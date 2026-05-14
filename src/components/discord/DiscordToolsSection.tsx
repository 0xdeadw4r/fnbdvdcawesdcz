"use client"

import { useState, useEffect } from "react"
import { RefreshCw, Shield, User, UserPlus, Zap, Activity, Info, Settings, LayoutGrid, Terminal } from "lucide-react"

export function DiscordToolsSection() {
    const [loading, setLoading] = useState(false)
    const [activeSubTab, setActiveSubTab] = useState<'humanizer' | 'joiner' | 'vanity' | 'generator' | 'core' | 'onliner'>('humanizer')

    // State for inputs
    const [token, setToken] = useState("")
    const [multiTokens, setMultiTokens] = useState("")
    const [selectedStatus, setSelectedStatus] = useState("online")
    const [inviteCode, setInviteCode] = useState("")
    const [guildId, setGuildId] = useState("")
    const [bio, setBio] = useState("")
    const [onlineCount, setOnlineCount] = useState(0)

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await fetch('/api/discord/online/stats');
                if (res.ok) {
                    const data = await res.json();
                    setOnlineCount(data.count);
                }
            } catch (e) {}
        };
        fetchStats();
        const interval = setInterval(fetchStats, 5000);
        return () => clearInterval(interval);
    }, []);

    const handleStatusUpdate = async (status: string) => {
        setSelectedStatus(status);
        if (onlineCount > 0) {
            try {
                await fetch('/api/discord/online/update-presence', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        tokens: multiTokens.split('\n').filter(t => t.trim()), 
                        status 
                    })
                });
            } catch (e) {}
        }
    };

    const handleAction = async (type: string) => {
        setLoading(true)
        try {
            let endpoint = '/api/discord/humanize';
            let body: any = { token, bio };

            if (type === 'humanizer' && multiTokens.trim()) {
                const tokens = multiTokens.split('\n').filter(t => t.trim());
                for (const t of tokens) {
                    await fetch('/api/discord/humanize', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ token: t, bio })
                    });
                }
                alert(`Bulk Humanization finished for ${tokens.length} tokens.`);
            } else {
                if (type === 'joiner') {
                    endpoint = '/api/discord/join';
                    body = { token, inviteCode };
                } else if (type === 'vanity') {
                    endpoint = '/api/discord/vanity/start';
                    body = { token, targetGuildId: guildId };
                } else if (type === 'onliner') {
                    endpoint = '/api/discord/online';
                    body = { tokens: multiTokens.split('\n').filter(t => t.trim()), status: selectedStatus };
                } else if (type.startsWith('core-')) {
                    endpoint = '/api/core/cleanup';
                    body = { 
                        token, 
                        guildId, 
                        options: {
                            pruneUsers: type === 'core-prune',
                            reorganizeChannels: type === 'core-channels',
                            resetRoles: type === 'core-roles'
                        } 
                    };
                }

                const res = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(body)
                });

                if (!res.ok) throw new Error(await res.text());
                alert(`${type} task completed or initiated.`);
            }
        } catch (err: any) {
            alert(`Error: ${err.message}`);
        }
        setLoading(false)
    }

    const tabs = [
        { id: 'onliner', label: 'Token Onliner', icon: Activity, desc: 'Multi-token persistent session manager' },
        { id: 'humanizer', label: 'Humanizer', icon: User, desc: 'Profile bio and identity updater' },
        { id: 'joiner', label: 'Server Joiner', icon: UserPlus, desc: 'Mass server invitation handler' },
        { id: 'vanity', label: 'Vanity Guard', icon: Shield, desc: 'URL and vanity URL protection' },
        { id: 'core', label: 'Core Tasks', icon: Zap, desc: 'High-impact maintenance toolkit' },
        { id: 'generator', label: 'Generator', icon: LayoutGrid, desc: 'Account and asset generation' }
    ]

    return (
        <div className="flex flex-col lg:flex-row gap-8 min-h-[600px]">
            {/* Sidebar Navigation */}
            <aside className="w-full lg:w-72 flex-shrink-0 space-y-2">
                <div className="mb-6 px-2">
                    <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 mb-1">Navigation</h2>
                    <p className="text-xs text-zinc-500 font-medium">Select an automation module</p>
                </div>
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveSubTab(tab.id as any)}
                        className={`w-full flex items-start gap-4 p-4 rounded-2xl transition-all group border ${activeSubTab === tab.id ? 'bg-white border-zinc-200 shadow-sm ring-1 ring-zinc-950/5' : 'bg-transparent border-transparent hover:bg-zinc-50'}`}
                    >
                        <div className={`mt-1 p-2 rounded-xl transition-colors ${activeSubTab === tab.id ? 'bg-zinc-950 text-white' : 'bg-zinc-100 text-zinc-400 group-hover:bg-zinc-200 group-hover:text-zinc-600'}`}>
                            <tab.icon className="w-4 h-4" />
                        </div>
                        <div className="flex flex-col items-start text-left">
                            <span className={`text-sm font-bold tracking-tight ${activeSubTab === tab.id ? 'text-zinc-950' : 'text-zinc-500 group-hover:text-zinc-900'}`}>{tab.label}</span>
                            <span className="text-[10px] text-zinc-400 font-medium leading-tight mt-0.5">{tab.desc}</span>
                        </div>
                    </button>
                ))}
            </aside>

            {/* Main Content Area */}
            <div className="flex-1 space-y-6">
                <div className="bg-white border border-zinc-200 rounded-[32px] p-8 shadow-sm">
                    {/* Module Header */}
                    <div className="flex items-center justify-between mb-8 pb-8 border-b border-zinc-100">
                        <div className="flex items-center gap-4">
                            <div className="p-3 bg-zinc-50 rounded-2xl">
                                {tabs.find(t => t.id === activeSubTab)?.icon && <Activity className="w-6 h-6 text-zinc-950" />}
                            </div>
                            <div>
                                <h3 className="text-xl font-bold tracking-tight text-zinc-950">{tabs.find(t => t.id === activeSubTab)?.label}</h3>
                                <p className="text-sm text-zinc-500 font-medium">Active Configuration Protocol</p>
                            </div>
                        </div>
                        {activeSubTab === 'onliner' && (
                            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 border border-emerald-100 rounded-full">
                                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                                <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{onlineCount} Tokens Active</span>
                            </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 xl:grid-cols-1 gap-12">
                        <div className="space-y-8">
                            {/* Token Input - Always prominent */}
                            <div className="space-y-3">
                                <div className="flex justify-between items-center px-1">
                                    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">Master Authorization</label>
                                    <span className="text-[10px] text-zinc-300 font-bold uppercase tracking-widest">Access Token</span>
                                </div>
                                <input
                                    type="text"
                                    value={token}
                                    onChange={(e) => setToken(e.target.value)}
                                    placeholder="Enter single token for targeted actions..."
                                    className="w-full h-14 px-6 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm font-mono focus:outline-none focus:ring-4 focus:ring-zinc-950/5 focus:border-zinc-950 transition-all"
                                    autoComplete="off"
                                />
                            </div>

                            {/* Dynamic Module Content */}
                            <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                                {activeSubTab === 'onliner' && (
                                    <div className="space-y-8">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-1">Fleet Deployment (Multi-Token)</label>
                                            <textarea
                                                value={multiTokens}
                                                onChange={(e) => setMultiTokens(e.target.value)}
                                                placeholder="token-1&#10;token-2&#10;..."
                                                className="w-full h-48 p-6 bg-zinc-50 border border-zinc-200 rounded-2xl text-[11px] font-mono focus:outline-none focus:border-zinc-950 transition-all resize-none shadow-inner"
                                                autoComplete="off"
                                            />
                                        </div>
                                        <div className="space-y-4">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-1">Target Session Status</label>
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                                {['online', 'idle', 'dnd', 'invisible'].map(status => (
                                                    <button
                                                        key={status}
                                                        onClick={() => handleStatusUpdate(status)}
                                                        className={`h-14 border rounded-2xl text-[10px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-3 ${selectedStatus === status ? 'bg-zinc-950 border-zinc-950 text-white shadow-lg' : 'bg-white border-zinc-200 text-zinc-400 hover:border-zinc-900 hover:text-zinc-900'}`}
                                                    >
                                                        <div className={`w-2 h-2 rounded-full ${status === 'online' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : status === 'idle' ? 'bg-amber-500' : status === 'dnd' ? 'bg-red-500' : 'bg-zinc-300'}`} />
                                                        {status}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeSubTab === 'humanizer' && (
                                    <div className="space-y-8">
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-1">Bulk Targets (Optional)</label>
                                            <textarea
                                                value={multiTokens}
                                                onChange={(e) => setMultiTokens(e.target.value)}
                                                placeholder="Paste tokens for mass bio update..."
                                                className="w-full h-32 p-6 bg-zinc-50 border border-zinc-200 rounded-2xl text-[11px] font-mono focus:outline-none focus:border-zinc-950 transition-all resize-none shadow-inner"
                                                autoComplete="off"
                                            />
                                        </div>
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-1">Identity Payload (Bio / Adder)</label>
                                            <textarea
                                                value={bio}
                                                onChange={(e) => setBio(e.target.value)}
                                                placeholder="Enter custom bio text..."
                                                className="w-full h-32 p-6 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm focus:outline-none focus:border-zinc-950 transition-all resize-none shadow-inner"
                                                autoComplete="off"
                                            />
                                        </div>
                                    </div>
                                )}

                                {activeSubTab === 'joiner' && (
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-1">Invite Vector</label>
                                        <input
                                            type="text"
                                            value={inviteCode}
                                            onChange={(e) => setInviteCode(e.target.value)}
                                            placeholder="invite-code-here..."
                                            className="w-full h-14 px-6 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm focus:outline-none focus:border-zinc-950 transition-all"
                                            autoComplete="off"
                                        />
                                    </div>
                                )}

                                {activeSubTab === 'vanity' && (
                                    <div className="space-y-3">
                                        <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-1">Guild Sector Protection</label>
                                        <input
                                            type="text"
                                            value={guildId}
                                            onChange={(e) => setGuildId(e.target.value)}
                                            placeholder="Enter target Guild ID..."
                                            className="w-full h-14 px-6 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm focus:outline-none focus:border-zinc-950 transition-all"
                                            autoComplete="off"
                                        />
                                    </div>
                                )}

                                {activeSubTab === 'core' && (
                                    <div className="space-y-8">
                                        <div className="p-8 bg-zinc-50/50 border border-zinc-100 rounded-[24px] space-y-6">
                                            <div className="flex items-center justify-between">
                                                <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-600">Core Maintenance Arsenal</h4>
                                                <div className="px-2 py-1 bg-zinc-600 text-white text-[8px] font-black uppercase rounded-md tracking-widest">Admin Privileges</div>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                {[
                                                    { id: 'prune', label: 'Prune Users' },
                                                    { id: 'reset', label: 'Reset Security' },
                                                    { id: 'channels', label: 'Refresh Channels' },
                                                    { id: 'roles', label: 'Refresh Roles' }
                                                ].map(action => (
                                                    <button 
                                                        key={action.id}
                                                        onClick={() => handleAction(`core-${action.id}`)}
                                                        className="h-12 bg-white border border-zinc-200 text-zinc-600 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-zinc-950 hover:text-white transition-all shadow-sm"
                                                    >
                                                        {action.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        
                                        <div className="space-y-3">
                                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400 ml-1">Automated Responder</label>
                                            <div className="flex gap-4">
                                                <input
                                                    type="text"
                                                    placeholder="Target User ID..."
                                                    className="flex-1 h-14 px-6 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm focus:outline-none focus:border-zinc-950"
                                                />
                                                <button className="px-8 bg-zinc-950 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl transition-all">Send</button>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {activeSubTab === 'generator' && (
                                    <div className="p-12 bg-zinc-950 rounded-[24px] text-center space-y-6 shadow-2xl">
                                        <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center mx-auto">
                                            <Terminal className="w-8 h-8 text-white" />
                                        </div>
                                        <div className="space-y-2">
                                            <h3 className="text-xl font-bold text-white tracking-tight">Standalone Terminal Required</h3>
                                            <p className="text-zinc-500 text-xs max-w-xs mx-auto">High-performance generation protocols must be executed via the .p9th binary for optimal stability.</p>
                                        </div>
                                        <button className="px-10 h-12 bg-white text-black text-[10px] font-black uppercase tracking-[0.2em] rounded-xl hover:bg-zinc-200 transition-all">Download Toolset</button>
                                    </div>
                                )}
                            </div>

                            {/* Global Action Button */}
                            {!['generator', 'core'].includes(activeSubTab) && (
                                <button
                                    onClick={() => handleAction(activeSubTab)}
                                    disabled={loading || (activeSubTab === 'onliner' ? !multiTokens : !token)}
                                    className="w-full h-16 bg-zinc-950 text-white text-xs font-black uppercase tracking-[0.3em] rounded-2xl hover:bg-zinc-800 transition-all disabled:opacity-30 disabled:hover:bg-zinc-950 flex items-center justify-center gap-3 shadow-xl"
                                >
                                    {loading ? <RefreshCw className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5 fill-current" />}
                                    {loading ? 'Initializing Protocol...' : `Initiate ${activeSubTab}`}
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Secondary Info Area */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-zinc-50 rounded-[24px] p-8 border border-zinc-100">
                        <div className="flex items-center gap-3 mb-6">
                            <Info className="w-4 h-4 text-zinc-400" />
                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-400">System Directives</h4>
                        </div>
                        <ul className="space-y-4">
                            {[
                                "Ensure high-quality rotating HQ proxies.",
                                "Automated worker mimics official client build versions.",
                                "Persistence requires gateway heartbeat sync.",
                                "Validate tokens before mass execution."
                            ].map((tip, i) => (
                                <li key={i} className="text-xs text-zinc-500 flex gap-3 items-start">
                                    <div className="w-1.5 h-1.5 bg-zinc-950 rounded-full mt-1.5 shrink-0" />
                                    <span className="font-medium">{tip}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="bg-zinc-950 rounded-[24px] p-8 text-white flex flex-col justify-between">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">Security Status</span>
                            <div className="px-2 py-1 bg-white/10 rounded-md text-[8px] font-black tracking-widest uppercase">Stealth v4.0</div>
                        </div>
                        <div className="space-y-4 mt-8">
                            <div className="flex items-center justify-between text-xs font-bold tracking-tight">
                                <span className="text-zinc-400">Proxies Active</span>
                                <span className="text-emerald-400">Connected</span>
                            </div>
                            <div className="flex items-center justify-between text-xs font-bold tracking-tight">
                                <span className="text-zinc-400">Hardware ID</span>
                                <span className="text-blue-400">Spoofed</span>
                            </div>
                            <div className="flex items-center justify-between text-xs font-bold tracking-tight">
                                <span className="text-zinc-400">Session Guard</span>
                                <span className="text-white">Active</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
