const axios = require('axios');
const WebSocket = require('ws');
const { HttpsProxyAgent } = require('https-proxy-agent');

class DiscordAutomation {
    static PROXY = process.env.PROXY_URL || null;
    static agent = DiscordAutomation.PROXY ? new HttpsProxyAgent(DiscordAutomation.PROXY) : null;

    static BUILD_NUMBER = 311000; // Fallback

    static async fetchBuildNumber() {
        try {
            const resp = await axios.get('https://discord.com/login', { httpsAgent: this.agent });
            const assetUrls = resp.data.match(/\/assets\/([a-zA-Z0-9_-]+)\.js/g);
            if (!assetUrls) return this.BUILD_NUMBER;

            for (const assetUrl of assetUrls.reverse()) {
                const jsResp = await axios.get(`https://discord.com${assetUrl}`, { httpsAgent: this.agent });
                const match = jsResp.data.match(/buildNumber["\s:,]+(\d{4,7})/);
                if (match) {
                    this.BUILD_NUMBER = parseInt(match[1]);
                    return this.BUILD_NUMBER;
                }
            }
        } catch (e) {
            console.error('Failed to fetch build number:', e);
        }
        return this.BUILD_NUMBER;
    }

    static getHeaders(token, superProps) {
        return {
            'accept': '*/*',
            'accept-language': 'en-US',
            'authorization': token,
            'content-type': 'application/json',
            'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'x-debug-options': 'bugReporterEnabled',
            'x-discord-locale': 'en-US',
            'x-super-properties': superProps || 'eyJvcyI6IldpbmRvd3MiLCJicm93c2VyIjoiQ2hyb21lIiwiZGV2aWNlIjoiIiwic3lzdGVtX2xvY2FsZSI6ImVuLVVTIiwiYnJvd3Nlcl91c2VyX2FnZW50IjoiTW96aWxsYS81LjAgKFdpbmRvd3MgTlQgMTAuMDsgV2luNjQ7IHg2NCkgQXBwbGVXZWJLaXQvNTM3LjM2IChLSFRNTCwgbGlrZSBHZWNrbykgQ2hyb21lLzEyMC4wLjAuMCBTYWZhcmkvNTM3LjM2IiwiYnJvd3Nlcl92ZXJzaW9uIjoiMTIwLjAuMC4wIiwib3NfdmVyc2lvbiI6IjEwIiwicmVmZXJyZXIiOiIiLCJyZWZlcnJpbmdfZG9tYWluIjoiIiwicmVmZXJyZXJfY3VycmVudCI6IiIsInJlZmVycmluZ19kb21haW5fY3VycmVudCI6IiIsInJlbGVhc2VfY2hhbm5lbCI6InN0YWJsZSIsImNsaWVudF9idWlsZF9udW1iZXIiOjMxMTAwMCwiY2xpZW50X2V2ZW50X3NvdXJjZSI6bnVsbH0=',
        };
    }

    static async humanize(options) {
        const headers = this.getHeaders(options.token);
        const results = { success: true, steps: [] };

        try {
            if (options.bio || options.pronouns || options.avatar) {
                const patchData = {};
                if (options.bio) patchData.bio = options.bio;
                if (options.pronouns) patchData.pronouns = options.pronouns;
                if (options.avatar) patchData.avatar = options.avatar;

                const resp = await axios.patch('https://discord.com/api/v9/users/@me', patchData, { 
                    headers,
                    httpsAgent: this.agent
                });
                results.steps.push({ name: 'profile_update', success: resp.status === 200 });
            }

            if (options.displayName) {
                const resp = await axios.patch('https://discord.com/api/v9/users/@me/profile', {
                    global_name: options.displayName
                }, { 
                    headers,
                    httpsAgent: this.agent
                });
                results.steps.push({ name: 'display_name_update', success: resp.status === 200 });
            }

            if (options.hypesquadHouse) {
                const resp = await axios.post('https://discord.com/api/v9/hypesquad/online', {
                    house_id: options.hypesquadHouse
                }, { 
                    headers,
                    httpsAgent: this.agent
                });
                results.steps.push({ name: 'hypesquad_update', success: resp.status === 204 || resp.status === 200 });
            }

        } catch (e) {
            results.success = false;
            results.error = e.response?.data || e.message;
        }

        return results;
    }

    static async joinServer(token, inviteCode) {
        const headers = this.getHeaders(token);
        try {
            const resp = await axios.post(`https://discord.com/api/v9/invites/${inviteCode}`, {}, { 
                headers,
                httpsAgent: this.agent
            });
            return { success: true, data: resp.data };
        } catch (e) {
            return { success: false, error: e.response?.data || e.message };
        }
    }

    static activeConnections = new Map();

    static async onliner(token, status = 'online') {
        if (this.activeConnections.has(token)) {
            try { this.activeConnections.get(token).close(); } catch (e) {}
        }

        return new Promise((resolve, reject) => {
            const ws = new WebSocket('wss://gateway.discord.gg/?v=9&encoding=json', {
                agent: this.agent
            });
            let heartbeated = false;

            ws.on('open', () => {
                // console.log(`Token ${token.substring(0, 10)}... connecting...`);
            });

            ws.on('message', (data) => {
                const payload = JSON.parse(data);
                const { op, t, d } = payload;

                if (op === 10) {
                    const { heartbeat_interval } = d;
                    const heartbeat = setInterval(() => {
                        if (ws.readyState === WebSocket.OPEN) {
                            ws.send(JSON.stringify({ op: 1, d: null }));
                        } else {
                            clearInterval(heartbeat);
                        }
                    }, heartbeat_interval);

                    ws.send(JSON.stringify({
                        op: 2,
                        d: {
                            token: token,
                            properties: { os: 'Windows', browser: 'Chrome', device: '' },
                            presence: { status: status, afk: false }
                        }
                    }));
                } else if (op === 0 && t === 'READY') {
                    console.log(`✅ Token ${token.substring(0, 10)}... ONLINE (${status})`);
                    heartbeated = true;
                    this.activeConnections.set(token, ws);
                    resolve(ws);
                }
            });

            ws.on('error', (e) => {
                reject(e);
            });

            ws.on('close', () => {
                this.activeConnections.delete(token);
            });

            setTimeout(() => {
                if (!heartbeated) {
                    ws.close();
                    reject(new Error('Connection timeout'));
                }
            }, 15000);
        });
    }

    static getActiveCount() {
        return this.activeConnections.size;
    }

    static async multiOnliner(tokens, status = 'online') {
        const promises = tokens.map(token => this.onliner(token.trim(), status).catch(err => ({ success: false, error: err.message })));
        const results = await Promise.all(promises);
        return {
            total: tokens.length,
            online: results.filter(r => !(r instanceof Error) && r.readyState === WebSocket.OPEN).length
        };
    }

    static async updatePresence(tokens, status) {
        for (const token of tokens) {
            const ws = this.activeConnections.get(token);
            if (ws && ws.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({
                    op: 3,
                    d: {
                        since: status === 'idle' ? Date.now() : null,
                        activities: [],
                        status: status,
                        afk: status === 'idle'
                    }
                }));
            }
        }
    }
}

class VanityGuard {
    static guilds = {};
    static socket = null;

    static start(token, targetGuildId, successWebhook) {
        this.socket = new WebSocket('wss://gateway.discord.gg', {
            agent: DiscordAutomation.agent
        });

        this.socket.on('open', () => {
            console.log('Vanity Guard connected.');
        });

        this.socket.on('message', async (message) => {
            const data = JSON.parse(message);
            if (data.op === 0) {
                if (data.t === 'READY') {
                    data.d.guilds.forEach((g) => {
                        if (g.vanity_url_code) this.guilds[g.id] = g.vanity_url_code;
                    });
                } else if (data.t === 'GUILD_UPDATE' || data.t === 'GUILD_DELETE') {
                    const guildId = data.d.id || data.d.guild_id;
                    const oldVanity = this.guilds[guildId];
                    if (oldVanity && data.d.vanity_url_code !== oldVanity) {
                        console.log(`Vanity ${oldVanity} released by guild ${guildId}! Attempting claim...`);
                        this.claim(token, targetGuildId, oldVanity, successWebhook);
                    }
                }
            } else if (data.op === 10) {
                setInterval(() => this.socket?.send(JSON.stringify({ op: 1, d: null })), data.d.heartbeat_interval);
                this.socket.send(JSON.stringify({
                    op: 2,
                    d: {
                        token: token,
                        intents: 1,
                        properties: { os: 'Windows', browser: 'Chrome', device: '' }
                    }
                }));
            }
        });
    }

    static async claim(token, guildId, code, webhook) {
        try {
            const resp = await axios.patch(`https://discord.com/api/v9/guilds/${guildId}/vanity-url`, {
                code: code
            }, {
                headers: { 'authorization': token, 'content-type': 'application/json' },
                httpsAgent: DiscordAutomation.agent
            });

            if (resp.status === 200) {
                console.log(`Successfully claimed vanity: ${code}`);
                if (webhook) {
                    await axios.post(webhook, {
                        content: `@everyone Successfully claimed vanity: **${code}**`
                    }, {
                        httpsAgent: DiscordAutomation.agent
                    });
                }
            }
        } catch (e) {
            console.error(`Failed to claim vanity ${code}:`, e.response?.data || e.message);
        }
    }
}

module.exports = { DiscordAutomation, VanityGuard };
