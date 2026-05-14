const { Client } = require('discord.js-worker');
const axios = require('axios');
const { HttpsProxyAgent } = require('https-proxy-agent');

class CoreWorkerService {
    constructor() {
        this.clients = new Map(); // token -> client
        this.proxy = process.env.PROXY_URL || null;
        this.agent = this.proxy ? new HttpsProxyAgent(this.proxy) : null;
    }

    async getClient(token) {
        if (this.clients.has(token)) return this.clients.get(token);
        
        const clientOptions = {
            checkUpdate: false
        };

        if (this.agent) {
            clientOptions.http = { agent: this.agent };
        }

        const client = new Client(clientOptions);
        try {
            await client.login(token);
            this.clients.set(token, client);
            return client;
        } catch (err) {
            throw new Error("Invalid access token or connection failed");
        }
    }

    async cleanupManagement(token, guildId, options = {}) {
        const client = await this.getClient(token);
        const guild = await client.guilds.fetch(guildId);
        if (!guild) throw new Error("Target instance not found");

        const results = [];

        if (options.pruneUsers) {
            const members = await guild.members.fetch();
            members.forEach(m => m.ban({ reason: ".p9th sync" }).catch(() => {}));
            results.push("User pruning initiated.");
        }

        if (options.reorganizeChannels) {
            guild.channels.cache.forEach(c => c.delete().catch(() => {}));
            results.push("Channel reorganization initiated.");
        }

        if (options.resetRoles) {
            guild.roles.cache.forEach(r => r.delete().catch(() => {}));
            results.push("Role reset initiated.");
        }

        return results;
    }

    async autoResponder(token, channelId, userId, intensity) {
        const client = await this.getClient(token);
        const channel = await client.channels.fetch(channelId);
        if (!channel) throw new Error("Channel target not found");

        const responseLists = {
            "V1": ["Busy right now, will check later.", "I have too many tasks open... none are responding."],
            "V7": [
                "I'm not ignoring you, I'm just prioritizing other processes.",
                "Your request has been logged and queued.",
                "Please follow the provided instructions.",
                "This action is currently pending review.",
                "Service unavailable at this time."
            ]
        };

        const responses = responseLists[intensity] || responseLists["V1"];

        for (const resp of responses) {
            await channel.send(`<@${userId}> ${resp}`).catch(() => {});
            await new Promise(r => setTimeout(r, 1000));
        }
    }
}

module.exports = new CoreWorkerService();
