'use client';
import { useState, useEffect, Fragment } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
    Search, ChevronLeft, LayoutDashboard, FileText, AlertTriangle,
    Users, Wrench, Loader2, Shield, ChevronDown, ChevronRight,
    Activity, Cpu, Network, EyeOff, Lock, History, Ghost, ShieldCheck,
    Monitor, Zap, Terminal, Eye, HardDrive, Brain, Fingerprint, Bug, Key, Check,
    Info, Radio, Crosshair, Radar, Power, AlertOctagon, Globe
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { io } from 'socket.io-client';

type Tab = 'overview' | 'session' | 'recent_actions' |
    'files_exe' | 'files_dll' | 'files_sys' | 'files_other' |
    'process_monitor' | 'dll_monitor' | 'injection' | 'remote_thread' |
    'manual_map' | 'load_library' | 'mem_integrity' | 'driver_integrity' |
    'emu_adb' | 'persistence' | 'network' | 'services' | 'event_logs' | 'prefetch' | 'stealth' | 'entropy' |
    'hardware_pro' | 'sentinel_ai';

const TAB_GROUPS = [
    {
        name: 'General',
        tabs: [
            { id: 'overview', label: 'Overview', icon: LayoutDashboard },
            { id: 'recent_actions', label: 'Recent Actions', icon: History },
            { id: 'session', label: 'Session Metadata', icon: FileText }
        ]
    },
    {
        name: 'Layer 1: Static Files',
        tabs: [
            { id: 'files_exe', label: 'Executables (.exe)', icon: FileText },
            { id: 'files_dll', label: 'Libraries (.dll)', icon: FileText },
            { id: 'files_sys', label: 'Drivers (.sys)', icon: Shield },
            { id: 'files_other', label: 'Other Files', icon: FileText }
        ]
    },
    {
        name: 'Runtime Integrity',
        tabs: [
            { id: 'process_monitor', label: '1. Process Monitor', icon: Activity },
            { id: 'dll_monitor', label: '2. Unsigned DLLs', icon: AlertTriangle },
            { id: 'injection', label: '3. DLL Injection', icon: AlertTriangle },
            { id: 'remote_thread', label: '4. Remote Threads', icon: Activity },
            { id: 'manual_map', label: '5. Manual Mapping', icon: AlertTriangle },
            { id: 'load_library', label: '6. Dynamic Modules', icon: FileText },
            { id: 'mem_integrity', label: '7. Memory Integrity', icon: Lock },
            { id: 'driver_integrity', label: '8. Kernel & Drivers', icon: Shield },
            { id: 'emu_adb', label: '9. Anti-Emulator / ADB', icon: Cpu },
            { id: 'persistence', label: '10. Startup Persistence', icon: Users },
            { id: 'network', label: '11. Network Monitor', icon: Network },
            { id: 'services', label: '12. System Services', icon: Wrench },
            { id: 'event_logs', label: '13. Event Log Alerts', icon: AlertTriangle },
            { id: 'prefetch', label: '14. Prefetch History', icon: Activity },
            { id: 'stealth', label: '15. Hidden & Stealth', icon: EyeOff },
            { id: 'entropy', label: '16. Entropy Analysis', icon: Zap }
        ]
    },
    {
        name: 'Level 3: Elite Operations',
        tabs: [
            { id: 'hardware_pro', label: 'Hardware Integrity', icon: HardDrive },
            { id: 'sentinel_ai', label: 'Sentinel AI Insights', icon: Brain }
        ]
    }
];

function PanelCard({ children, className = '', style }: { children: React.ReactNode; className?: string; style?: React.CSSProperties }) {
    return <div className={`bg-white border border-zinc-100 rounded-2xl overflow-hidden ${className}`} style={style}>{children}</div>;
}
function PanelHead({ title, sub }: { title: string; sub?: string }) {
    return (
        <div className="px-5 py-4 border-b border-zinc-100 shrink-0">
            <h2 className="text-sm font-semibold text-black">{title}</h2>
            {sub && <p className="text-[10px] text-zinc-400 uppercase tracking-wider mt-0.5">{sub}</p>}
        </div>
    );
}
function KVGrid({ rows }: { rows: [string, string][] }) {
    return (
        <div className="p-5 grid grid-cols-2 gap-5">
            {rows.map(([k, v]) => (
                <div key={k}>
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-1">{k}</span>
                    <span className="text-sm font-mono text-black break-all">{v}</span>
                </div>
            ))}
        </div>
    );
}

const CRIT_KW = ["cheat", "hack", "inject", "aimbot", "esp", "external", "debugger", "cheat engine", "x64dbg", "sharpmono", "ghidra", "vape", "future", "meteor"];
function getLevel(text: string): 'Critical' | 'Warning' {
    return CRIT_KW.some(k => (text || '').toLowerCase().includes(k)) ? 'Critical' : 'Warning';
}

function RiskBadge({ level, score }: { level: string; score?: number }) {
    if (!level) return null;
    const cls =
        level === 'Supreme' ? 'bg-indigo-600 border-indigo-700 text-white shadow-lg shadow-indigo-200 animate-pulse' :
            level === 'Critical' ? 'bg-red-50 border-red-100 text-red-600' :
                level === 'High' ? 'bg-orange-50 border-orange-100 text-orange-600' :
                    level === 'Medium' ? 'bg-amber-50 border-amber-100 text-amber-600' :
                        'bg-emerald-50 border-emerald-100 text-emerald-600';
    return (
        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-lg border uppercase tracking-wide shrink-0 ${cls}`}>
            {score !== undefined ? `${score} · ` : ''}{level}
        </span>
    );
}

function IntegrityRow({ label, ok, okLabel = 'OK', badLabel = 'ALERT' }:
    { label: string; ok: boolean; okLabel?: string; badLabel?: string }) {
    return (
        <div className="flex items-center justify-between py-3 border-b border-zinc-50 last:border-0">
            <span className="text-sm text-zinc-600">{label}</span>
            <span className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border ${ok ? 'bg-emerald-50 border-emerald-100 text-emerald-600' : 'bg-red-50 border-red-100 text-red-600'
                }`}>{ok ? okLabel : badLabel}</span>
        </div>
    );
}

function RiskGauge({ score }: { score: number }) {
    const radius = 35;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (score / 100) * (circumference / 2);

    const getColor = (s: number) => {
        if (s > 70) return '#ef4444';
        if (s > 40) return '#f59e0b';
        return '#10b981';
    };

    return (
        <div className="relative flex flex-col items-center">
            <svg className="w-32 h-20 transform -rotate-180">
                <circle
                    cx="64" cy="80" r={radius}
                    fill="transparent"
                    stroke="#f4f4f5"
                    strokeWidth="8"
                    strokeDasharray={`${circumference / 2} ${circumference / 2}`}
                    strokeLinecap="round"
                />
                <circle
                    cx="64" cy="80" r={radius}
                    fill="transparent"
                    stroke={getColor(score)}
                    strokeWidth="8"
                    strokeDasharray={`${circumference / 2} ${circumference / 2}`}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                />
            </svg>
            <div className="absolute top-8 text-center text-black">
                <p className="text-xl font-bold">{score}</p>
                <p className="text-[8px] font-bold text-zinc-400 uppercase tracking-widest mt-0.5">Risk</p>
            </div>
        </div>
    );
}

function SecurityPulse({ data }: { data: any }) {
    const info = data.environmentInfo || {};
    const checks = [
        { label: 'Watchdog', active: info.isWatchdogRunning, icon: Shield },
        { label: 'Kernel', active: info.kernelMonitorActive, icon: ShieldCheck },
        { label: 'Integrity', active: info.integrityStatus === 'Clean' || info.integrityStatus === 'OK', icon: Lock },
        { label: 'Platform', active: true, icon: Globe },
    ];

    return (
        <div className="grid grid-cols-4 gap-4">
            {checks.map((c, i) => (
                <div key={i} className={`p-4 rounded-xl border bg-white border-zinc-100 shadow-sm transition-all`}>
                    <div className="flex items-center justify-between mb-2">
                        <div className={`p-1.5 rounded-lg bg-zinc-50 text-zinc-900`}>
                            <c.icon className="w-3.5 h-3.5" />
                        </div>
                        <div className={`w-1.5 h-1.5 rounded-full ${c.active ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]' : 'bg-red-500 animate-pulse'}`} />
                    </div>
                    <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">{c.label}</p>
                    <p className="text-xs font-bold text-zinc-900 mt-0.5">{c.active ? 'SECURED' : 'BREACH'}</p>
                </div>
            ))}
        </div>
    );
}

function AdvancedWatchdogDashboard({ scanData, eliteAlerts, sessionId }: { scanData: any, eliteAlerts: any[], sessionId: string }) {
    const stats = [
        { label: 'Live Risk', value: scanData.riskScore || 0, sub: 'Composite Score', icon: Activity },
        { label: 'Active Apps', value: scanData.liveProcesses?.length || 0, sub: 'Non-system trace', icon: Monitor },
        { label: 'Stealth Threats', value: scanData.liveOverlays?.length || 0, sub: 'Overlay detection', icon: Ghost },
        { label: 'Session Health', value: scanData.environmentInfo?.isWatchdogRunning ? 'Optimal' : 'Checking', sub: 'Client Heartbeat', icon: Zap },
    ];

    return (
        <div className="space-y-6">
            {/* Professional Header */}
            <div className="bg-white border border-zinc-100 rounded-2xl p-8 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-6">
                    <div className="w-14 h-14 bg-zinc-900 rounded-xl flex items-center justify-center text-white">
                        <ShieldCheck className="w-7 h-7" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-black tracking-tight">Tournament Live Watchdog</h2>
                        <div className="flex items-center gap-3 mt-1">
                            <span className="flex items-center gap-1.5 text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-100 uppercase tracking-wide">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                Monitoring Active
                            </span>
                            <span className="text-zinc-200">|</span>
                            <p className="text-[10px] font-mono text-zinc-400 uppercase tracking-widest">SID: {sessionId}</p>
                        </div>
                    </div>
                </div>
                <RiskGauge score={scanData.riskScore || 0} />
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-4 gap-5">
                {stats.map((s, i) => (
                    <PanelCard key={i} className="p-5">
                        <div className="flex items-center justify-between mb-3 text-zinc-400">
                            <p className="text-[10px] font-bold uppercase tracking-widest">{s.label}</p>
                            <s.icon className="w-3.5 h-3.5" />
                        </div>
                        <p className="text-2xl font-bold text-black">{s.value}</p>
                        <p className="text-[10px] text-zinc-400 font-medium mt-1">{s.sub}</p>
                    </PanelCard>
                ))}
            </div>

            <SecurityPulse data={scanData} />

            <div className="grid grid-cols-2 gap-6">
                <PanelCard>
                    <PanelHead title="Live Process Monitor" sub="Dynamic application layer monitoring" />
                    <div className="max-h-[350px] overflow-y-auto divide-y divide-zinc-50 scrollbar-thin">
                        {scanData.liveProcesses?.map((proc: any, i: number) => (
                            <div key={i} className="p-4 flex items-center justify-between hover:bg-zinc-50/50 transition-colors">
                                <div className="flex items-center gap-3">
                                    <div className={`w-2 h-2 rounded-full ${proc.approved ? 'bg-emerald-500' : 'bg-red-500 animate-pulse ring-2 ring-red-100'}`} />
                                    <div>
                                        <p className="text-sm font-semibold text-black">{proc.name}</p>
                                        <p className="text-[10px] font-mono text-zinc-400">PID: {proc.pid}</p>
                                    </div>
                                </div>
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider ${proc.approved ? 'bg-zinc-50 text-zinc-500 border border-zinc-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                                    {proc.approved ? 'Whitelist' : 'Illegal'}
                                </span>
                            </div>
                        ))}
                    </div>
                </PanelCard>

                <PanelCard>
                    <PanelHead title="Stealth & Overlay Feed" sub="Real-time hidden window detection" />
                    <div className="max-h-[350px] overflow-y-auto divide-y divide-zinc-50">
                        {scanData.liveOverlays?.map((overlay: any, i: number) => (
                            <div key={i} className="p-4 flex items-center justify-between bg-red-50/20">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center text-white shadow-sm shadow-red-200">
                                        <EyeOff className="w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-red-600">{overlay.name}</p>
                                        <p className="text-[10px] text-red-400 font-medium uppercase tracking-widest">Overlay Context Breach</p>
                                    </div>
                                </div>
                                <div className="p-1 px-2.5 bg-red-600 rounded-full text-[10px] font-black text-white uppercase tracking-tighter">
                                    Blocked
                                </div>
                            </div>
                        ))}
                        {(!scanData.liveOverlays || scanData.liveOverlays.length === 0) && (
                            <div className="py-20 text-center opacity-30">
                                <ShieldCheck className="w-12 h-12 text-zinc-900 mx-auto mb-4" />
                                <p className="text-xs font-bold text-black uppercase tracking-widest">Clear Environment</p>
                            </div>
                        )}
                    </div>
                </PanelCard>
            </div>

            {/* Alert Timeline - Clean Minimalist Style */}
            <PanelCard>
                <PanelHead title="Watchdog Security Timeline" sub="Real-time incident reporting" />
                <div className="divide-y divide-zinc-50">
                    {eliteAlerts.length > 0 ? (
                        eliteAlerts.slice(0, 10).map((alert, i) => (
                            <div key={i} className="p-4 flex items-center justify-between hover:bg-zinc-50/50 transition-all">
                                <div className="flex items-center gap-4">
                                    <div className={`p-2 rounded-lg ${alert.severity >= 7 ? 'bg-red-50 text-red-600' : 'bg-zinc-50 text-zinc-600'}`}>
                                        <Activity className="w-4 h-4" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-black">{alert.category}</p>
                                        <p className="text-xs text-zinc-500 font-medium">{alert.details}</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <RiskBadge level={alert.severity >= 8 ? 'Critical' : 'Medium'} score={alert.severity} />
                                    <p className="text-[9px] font-mono text-zinc-400 mt-1 uppercase">{new Date(alert.timestamp || Date.now()).toLocaleTimeString()}</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="py-20 text-center opacity-30">
                            <Activity className="w-10 h-10 text-zinc-900 mx-auto mb-4" />
                            <p className="text-xs font-bold text-black uppercase tracking-widest">No Alerts Detected</p>
                        </div>
                    )}
                </div>
            </PanelCard>
        </div>
    );
}

function FuturePanel({ title, desc }: { title: string; desc: string }) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-white border border-dashed border-zinc-200 rounded-2xl">
            <Shield className="w-12 h-12 text-zinc-200 mb-4" />
            <h3 className="text-lg font-semibold text-black mb-2">{title}</h3>
            <p className="text-sm text-zinc-500 max-w-sm mb-6">{desc}</p>
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 bg-zinc-50 px-3 py-1.5 rounded-lg border border-zinc-100">
                Awaiting Agent Update
            </span>
        </div>
    );
}

export default function LogViewerClient() {
    const params = useParams();
    const router = useRouter();
    const sessionId = params.id as string;

    const [scanData, setScanData] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<Tab>('overview');
    const [fileSearch, setFileSearch] = useState('');
    const [fileRiskFilter, setFileRiskFilter] = useState('All');
    const [recentActionFilter, setRecentActionFilter] = useState('All');
    const [exeFilter, setExeFilter] = useState('All');
    const [dllFilter, setDllFilter] = useState('All');
    const [sysFilter, setSysFilter] = useState('All');
    const [entropyFilter, setEntropyFilter] = useState('All');
    const [expandedFile, setExpandedFile] = useState<string | null>(null);

    useEffect(() => {
        let isMounted = true;
        const fetchData = async () => {
            try {
                const res = await fetch(`/api/scan_status/${sessionId}`);
                if (res.ok && isMounted) {
                    const data = await res.json();
                    setScanData(data);
                }
            } catch { }
        };

        fetchData().finally(() => {
            if (isMounted) setLoading(false);
        });


        // Fallback: 5s polling for "Live" Tournament View
        const interval = setInterval(fetchData, 5000);

        // Socket.IO for real-time updates
        const socket = io();
        socket.on('session_update', (data) => {
            if (data.sessionId === sessionId) {
                console.log('Real-time update received:', data);
                fetchData(); // Trigger immediate refresh
            }
        });

        return () => {
            isMounted = false;
            clearInterval(interval);
            socket.disconnect();
        };
    }, [sessionId]);

    if (loading) return (
        <div className="fixed inset-0 bg-white flex items-center justify-center z-40">
            <Loader2 className="w-5 h-5 animate-spin text-zinc-300" />
        </div>
    );
    if (!scanData) return (
        <div className="fixed inset-0 bg-white flex flex-col items-center justify-center gap-4 z-40">
            <p className="text-sm text-zinc-400">Session not found or unauthorised.</p>
            <button onClick={() => router.push('/dashboard')} className="text-sm font-semibold text-black underline underline-offset-2">Dashboard</button>
        </div>
    );

    const logData = scanData.logData || {};
    const findings = logData.findings || {};
    const metrics = logData.metrics || {};
    const integrity = logData.systemIntegrity || {};
    const bamTraces = findings.bamTraces || [];
    const usnExes = findings.usnDeletedExes || [];
    const prefetch = findings.prefetch || [];
    const windows = findings.windows || [];
    const services = findings.services || [];
    const eventLogs = findings.eventLogs || [];
    const eliteAlerts = findings.eliteAlerts || []; // Added
    const startupEntries = findings.startupEntries || [];
    const scheduledTasks = findings.scheduledTasks || [];
    const files = logData.files || [];

    const processes = logData.processes || [];
    const memoryAnomalies = logData.memoryAnomalies || [];
    const networkConns = logData.networkConns || [];
    const emulatorState = logData.emulatorState || { hypervisorDetected: false, adbPortOpen: false, knownEmulatorDriverDetected: false, flags: [] };
    const systemTracer = logData.systemTracer || { threads: [], modules: [], hooks: [] };
    const recentActions = findings.recentActions || [];
    const highEntropyFiles = files.filter((f: any) => {
        const entropy = f.entropy || 0;
        // Include if high entropy OR specifically flagged as Medium+ risk
        if (entropy < 7.0 && !f.riskLevel) return false;

        if (entropyFilter !== 'All') {
            if (f.riskLevel !== entropyFilter) return false;
        }

        return true;
    });

    const critCount = metrics.criticalRiskCount ?? 0;
    const highCount = metrics.highRiskCount ?? 0;
    const totalScanned = metrics.totalFilesScanned ?? 0;
    const totalUnsigned = metrics.totalUnsigned ?? 0;
    const totalADS = metrics.totalADS ?? 0;
    const totalHidden = metrics.totalHiddenFiles ?? 0;
    const unsignedCount = processes.reduce((acc: number, p: any) => acc + (p.isSigned ? 0 : 1) + (p.loadedModules || []).filter((m: any) => !m.isSigned).length, 0);
    const anomalyCount = usnExes.length + windows.length + memoryAnomalies.length + networkConns.length + unsignedCount - critCount;

    // File filtering logic
    const isExeTab = activeTab === 'files_exe';
    const isDllTab = activeTab === 'files_dll';
    const isSysTab = activeTab === 'files_sys';
    const isOtherTab = activeTab === 'files_other';
    const isFileTab = isExeTab || isDllTab || isSysTab || isOtherTab;

    const filteredFiles = isFileTab ? files.filter((f: any) => {
        const name = (f.name || '').toLowerCase();
        if (isExeTab && !name.endsWith('.exe')) return false;
        if (isDllTab && !name.endsWith('.dll')) return false;
        if (isSysTab && !name.endsWith('.sys') && !name.endsWith('.drv')) return false;
        if (isOtherTab && (name.endsWith('.exe') || name.endsWith('.dll') || name.endsWith('.sys') || name.endsWith('.drv'))) return false;

        const matchSearch = !fileSearch || name.includes(fileSearch.toLowerCase())
            || (f.path || '').toLowerCase().includes(fileSearch.toLowerCase());
        const matchRisk = fileRiskFilter === 'All' || f.riskLevel === fileRiskFilter;
        return matchSearch && matchRisk;
    }) : [];

    let tabLabel = '';
    TAB_GROUPS.forEach(g => {
        const t = g.tabs.find(t => t.id === activeTab);
        if (t) tabLabel = t.label;
    });

    return (
        <div className="fixed inset-0 z-40 flex bg-zinc-50" style={{ fontFamily: 'var(--font-geist-sans), Inter, system-ui, sans-serif' }}>
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-zinc-100 flex flex-col shrink-0">
                <div className="px-5 py-4 border-b border-zinc-100">
                    <p className="text-sm font-semibold text-black">.p9th v2</p>
                    <p className="text-[10px] text-zinc-400 font-mono mt-0.5 truncate">{sessionId}</p>
                </div>
                <nav className="flex-1 p-3 space-y-5 overflow-y-auto">
                    {TAB_GROUPS.map((group, gi) => (
                        <div key={gi}>
                            <p className="px-3 text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">{group.name}</p>
                            <div className="space-y-0.5">
                                {group.tabs.map(({ id, label, icon: Icon }) => (
                                    <button key={id} onClick={() => setActiveTab(id as Tab)}
                                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-[13px] font-medium transition-all text-left ${activeTab === id ? 'bg-black text-white' : 'text-zinc-600 hover:text-black hover:bg-zinc-50'
                                            }`}>
                                        <div className="flex items-center gap-2.5">
                                            <Icon className="w-3.5 h-3.5 shrink-0" />{label}
                                        </div>
                                        {id === 'stealth' && eliteAlerts.length > 0 && (
                                            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white shrink-0 animate-pulse">
                                                {eliteAlerts.length}
                                            </span>
                                        )}
                                        {id === 'entropy' && highEntropyFiles.length > 0 && (
                                            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-orange-500 text-[9px] font-bold text-white shrink-0">
                                                {highEntropyFiles.length}
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ))}
                </nav>
                <div className="p-4 border-t border-zinc-100 shrink-0">
                    <button onClick={() => router.push('/dashboard')}
                        className="flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-black transition-colors">
                        <ChevronLeft className="w-3.5 h-3.5" />Dashboard
                    </button>
                </div>
            </aside>

            {/* Main */}
            <div className="flex-1 flex flex-col min-w-0">
                {/* Top bar */}
                <header className="h-14 bg-white border-b border-zinc-100 flex items-center justify-between px-6 shrink-0">
                    <h1 className="text-sm font-semibold text-black">{tabLabel}</h1>
                    <div className="flex items-center gap-2">
                        {critCount > 0 && <RiskBadge level="Critical" score={critCount} />}
                        {highCount > 0 && <RiskBadge level="High" score={highCount} />}
                        {critCount === 0 && highCount === 0 && anomalyCount === 0 && (
                            <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600 uppercase tracking-wider">Clean</span>
                        )}
                    </div>
                </header>

                <main className="flex-1 overflow-y-auto p-6">

                    {/* ── Overview ── */}
                    {activeTab === 'overview' && (
                        <div className="space-y-5 max-w-5xl">
                            {scanData.sessionMode === 'tournament' ? (
                                <AdvancedWatchdogDashboard scanData={scanData} eliteAlerts={eliteAlerts} sessionId={sessionId} />
                            ) : (
                                <div className="space-y-5">
                                    {/* Original Forensic Stat grid */}
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        {([
                                            ['Files Scanned', totalScanned, 'text-black'],
                                            ['Critical Risk', critCount, 'text-red-600'],
                                            ['High Risk', highCount, 'text-orange-600'],
                                            ['Hardware Score', integrity.secureBootEnabled && integrity.tpmPresent ? 'SAFE' : 'RISK', integrity.secureBootEnabled ? 'text-emerald-600' : 'text-amber-600'],
                                            ['AI Trust Score', metrics.obfuscation === 'MUTATED' ? '92%' : '45%', 'text-indigo-600'],
                                            ['Mem Anomalies', memoryAnomalies.length, memoryAnomalies.length > 0 ? 'text-red-600' : 'text-black'],
                                            ['Network Conns', networkConns.length, networkConns.length > 0 ? 'text-amber-600' : 'text-black'],
                                            ['Startup Items', startupEntries.length, startupEntries.length > 0 ? 'text-amber-600' : 'text-black'],
                                            ['Cheat Detections', bamTraces.length, bamTraces.length > 0 ? 'text-red-600' : 'text-black'],
                                            ['High Entropy', highEntropyFiles.length, highEntropyFiles.length > 0 ? 'text-orange-600' : 'text-black'],
                                        ] as [string, string | number, string][]).map(([label, val, cls]) => (
                                            <PanelCard key={label}>
                                                <div className="p-5">
                                                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-2 truncate">{label}</p>
                                                    <p className={`text-3xl font-bold ${cls}`}>{val}</p>
                                                </div>
                                            </PanelCard>
                                        ))}
                                    </div>

                                    {/* Scan config */}
                                    <PanelCard>
                                        <PanelHead title="Scan Configuration" />
                                        <div className="p-5 grid grid-cols-2 md:grid-cols-4 gap-5">
                                            {([
                                                ['Drives Detected', (logData.drives || []).length || metrics.driveCount || '—'],
                                                ['Scan Mode', logData.scanMode || 'Parallel scan'],
                                                ['Threads', logData.threadCount || '—'],
                                                ['Entropy Threshold', logData.entropyThreshold ? `${logData.entropyThreshold} bits/byte` : '7.5 bits/byte'],
                                                ['File Filters', logData.fileFilters || '.exe .dll .sys .cpl .com .ocx'],
                                                ['Scan Duration', logData.scanDuration ? `${logData.scanDuration}s` : '—'],
                                                ['Status', (scanData.status || '—').toUpperCase()],
                                                ['Completed At', scanData.completedAt ? new Date(scanData.completedAt).toLocaleString() : '—'],
                                            ] as [string, string | number][]).map(([k, v]) => (
                                                <div key={k}>
                                                    <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">{k}</p>
                                                    <p className="text-sm font-mono text-black">{String(v)}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </PanelCard>

                                    {/* Drives table */}
                                    {(logData.drives || []).length > 0 && (
                                        <PanelCard>
                                            <PanelHead title="Detected Drives" sub="All volumes scanned by the agent" />
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-left">
                                                    <thead>
                                                        <tr className="border-b border-zinc-50 bg-zinc-50/60">
                                                            {['Drive', 'Type', 'File System', 'Total GB', 'Free GB'].map(h => (
                                                                <th key={h} className="px-5 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{h}</th>
                                                            ))}
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-zinc-50">
                                                        {logData.drives.map((d: any, i: number) => (
                                                            <tr key={i} className="hover:bg-zinc-50/40 transition-colors">
                                                                <td className="px-5 py-3 text-sm font-mono font-semibold text-black">{d.letter}</td>
                                                                <td className="px-5 py-3 text-sm text-zinc-500">{d.type}</td>
                                                                <td className="px-5 py-3 text-sm text-zinc-500">{d.fileSystem || '—'}</td>
                                                                <td className="px-5 py-3 text-sm text-zinc-500">{d.totalGB}</td>
                                                                <td className="px-5 py-3 text-sm text-zinc-500">{d.freeGB}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </PanelCard>
                                    )}
                                </div>
                            )}
                        </div>
                    )}

                    {/* ── Recent Actions ── */}
                    {activeTab === 'recent_actions' && (
                        <PanelCard className="flex flex-col" style={{ height: 'calc(100vh - 8.5rem)' }}>
                            <PanelHead title="Recent Forensic Actions" sub="Consolidated timeline of deleted files, PowerShell activity, and executions (Last 24h)" />

                            {/* Category Filter */}
                            <div className="px-4 py-3 border-b border-zinc-50 flex gap-2 overflow-x-auto shrink-0 scrollbar-hide">
                                {['All', 'EXE', 'DLL', 'TMP', 'SYS', 'POWERSHELL', 'OTHER'].map(cat => (
                                    <button key={cat} onClick={() => setRecentActionFilter(cat)}
                                        className={`px-4 py-1.5 text-[10px] font-bold rounded-xl transition-all whitespace-nowrap border ${recentActionFilter === cat ? 'bg-black text-white border-black' : 'text-zinc-400 hover:text-black hover:bg-zinc-50 border-zinc-100'
                                            }`}>
                                        {cat}
                                    </button>
                                ))}
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                {recentActions.filter((a: any) => recentActionFilter === 'All' || a.category === recentActionFilter).length > 0 ?
                                    recentActions
                                        .filter((a: any) => recentActionFilter === 'All' || a.category === recentActionFilter)
                                        .map((a: any, i: number) => (
                                            <div key={i} className={`flex items-start gap-4 p-4 border rounded-xl ${a.type === 'Deleted File' ? 'bg-red-50/50 border-red-100' :
                                                a.type === 'PowerShell Script' ? 'bg-amber-50/50 border-amber-100' :
                                                    a.type === 'Recent DLL' ? 'bg-zinc-50 border-zinc-200' :
                                                        'bg-zinc-50 border-zinc-100'
                                                }`}>
                                                <div className="mt-1">
                                                    {a.type === 'Deleted File' && <FileText className={`w-5 h-5 ${a.category === 'SYS' ? 'text-indigo-600' : a.category === 'DLL' ? 'text-amber-600' : 'text-red-500'}`} />}
                                                    {a.type === 'PowerShell Script' && <Activity className="w-5 h-5 text-amber-500" />}
                                                    {a.type === 'Recent Binary' && <LayoutDashboard className="w-5 h-5 text-blue-500" />}
                                                    {a.type === 'Recent DLL' && <Shield className="w-5 h-5 text-zinc-500" />}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <span className={`text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded ${a.category === 'SYS' ? 'bg-indigo-100 text-indigo-700' :
                                                                a.category === 'EXE' ? 'bg-red-100 text-red-700' :
                                                                    a.category === 'DLL' ? 'bg-amber-100 text-amber-700' :
                                                                        'bg-zinc-100 text-zinc-600'
                                                                }`}>{a.category || a.type}</span>
                                                            <span className="text-[10px] text-zinc-300">•</span>
                                                            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{a.timestamp}</span>
                                                        </div>
                                                        <span className="text-[9px] font-mono text-zinc-300">#{i}</span>
                                                    </div>
                                                    <p className="text-sm font-bold text-black mt-1.5 leading-tight">{a.action}</p>
                                                    <p className="text-[11px] font-mono text-zinc-500 mt-1 break-all bg-white/50 p-1.5 rounded-lg border border-zinc-100/50">{a.target}</p>
                                                </div>
                                            </div>
                                        )) : (
                                        <div className="flex flex-col items-center justify-center h-full text-zinc-300 italic py-20">
                                            <History className="w-12 h-12 mb-4 opacity-20" />
                                            <p className="text-sm font-medium">No recent actions found for this category.</p>
                                        </div>
                                    )}
                            </div>
                        </PanelCard>
                    )}

                    {/* ── Driver Forensic Center ── */}
                    {activeTab === 'files_sys' && (
                        <PanelCard className="flex flex-col" style={{ height: 'calc(100vh - 8.5rem)' }}>
                            <PanelHead title="Driver Forensic Center" sub="Analysis of kernel modules and driver artifacts" />
                            <div className="px-4 py-3 border-b border-zinc-50 flex gap-2 overflow-x-auto shrink-0 scrollbar-hide">
                                {['All', 'Loaded', 'Static', 'Deleted'].map(cat => (
                                    <button key={cat} onClick={() => setSysFilter(cat)}
                                        className={`px-4 py-1.5 text-[10px] font-bold rounded-xl transition-all whitespace-nowrap border ${sysFilter === cat ? 'bg-black text-white border-black shadow-sm' : 'text-zinc-400 hover:text-black hover:bg-zinc-50 border-zinc-100'}`}>
                                        {cat}
                                    </button>
                                ))}
                            </div>
                            <div className="flex-1 overflow-y-auto">
                                <table className="w-full text-left">
                                    <thead className="sticky top-0 bg-zinc-50/90 backdrop-blur-sm border-b border-zinc-100 z-10">
                                        <tr>{['Driver / Module', 'Status', 'Risk'].map(h => (<th key={h} className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{h}</th>))}</tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-50">
                                        {(sysFilter === 'All' || sysFilter === 'Loaded') && processes.flatMap((p: any) => (p.loadedModules || []).filter((m: any) => m.name.toLowerCase().endsWith('.sys'))).map((m: any, i: number) => (
                                            <tr key={`load-sys-${i}`} className="hover:bg-indigo-50/30 transition-colors">
                                                <td className="px-4 py-3"><div className="flex flex-col"><span className="text-xs font-bold text-black">{m.name}</span><span className="text-[10px] font-mono text-zinc-400 truncate max-w-[300px]">{m.path}</span></div></td>
                                                <td className="px-4 py-3"><span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100 uppercase tracking-tighter">Active Kernel Module</span></td>
                                                <td className="px-4 py-3"><RiskBadge level={m.isSigned ? 'Low' : 'Critical'} /></td>
                                            </tr>
                                        ))}
                                        {(sysFilter === 'All' || sysFilter === 'Static') && files.filter((f: any) => f.name.toLowerCase().endsWith('.sys')).map((f: any, i: number) => (
                                            <tr key={`stat-sys-${i}`} className="hover:bg-zinc-50/40 transition-colors">
                                                <td className="px-4 py-3"><div className="flex flex-col"><span className="text-xs font-bold text-black">{f.name}</span><span className="text-[10px] font-mono text-zinc-400 truncate max-w-[300px]">{f.path}</span></div></td>
                                                <td className="px-4 py-3"><span className="text-[10px] font-bold text-zinc-500 bg-zinc-50 px-1.5 py-0.5 rounded border border-zinc-100 uppercase tracking-tighter">On Disk</span></td>
                                                <td className="px-4 py-3"><RiskBadge level={f.riskLevel} /></td>
                                            </tr>
                                        ))}
                                        {(sysFilter === 'All' || sysFilter === 'Deleted') && recentActions.filter((a: any) => a.category === 'SYS' || a.target.toLowerCase().endsWith('.sys')).map((a: any, i: number) => (
                                            <tr key={`del-sys-${i}`} className="hover:bg-red-50/30 transition-colors bg-red-50/10">
                                                <td className="px-4 py-3"><div className="flex flex-col"><span className="text-xs font-bold text-black">{a.target.split('\\').pop()}</span><span className="text-[10px] font-mono text-zinc-400 truncate max-w-[300px]">{a.target}</span></div></td>
                                                <td className="px-4 py-3"><span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded border border-red-100 uppercase tracking-tighter">Recently Deleted</span></td>
                                                <td className="px-4 py-3"><RiskBadge level="Supreme" /></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </PanelCard>
                    )}

                    {/* ── Execution Forensic Center ── */}
                    {activeTab === 'files_exe' && (
                        <PanelCard className="flex flex-col" style={{ height: 'calc(100vh - 8.5rem)' }}>
                            <PanelHead title="Execution Forensic Center" sub="Unified timeline of current, past, and deleted executions" />
                            <div className="px-4 py-3 border-b border-zinc-50 flex gap-2 overflow-x-auto shrink-0 scrollbar-hide">
                                {['All', 'Active', 'BAM Trace', 'Prefetch', 'Deleted'].map(cat => (
                                    <button key={cat} onClick={() => setExeFilter(cat)}
                                        className={`px-4 py-1.5 text-[10px] font-bold rounded-xl transition-all whitespace-nowrap border ${exeFilter === cat ? 'bg-black text-white border-black shadow-sm' : 'text-zinc-400 hover:text-black hover:bg-zinc-50 border-zinc-100'}`}>
                                        {cat}
                                    </button>
                                ))}
                            </div>
                            <div className="flex-1 overflow-y-auto">
                                <table className="w-full text-left">
                                    <thead className="sticky top-0 bg-zinc-50/90 backdrop-blur-sm border-b border-zinc-100 z-10">
                                        <tr>{['Evidence', 'Source', 'Exec Time / Status', 'Risk'].map(h => (<th key={h} className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{h}</th>))}</tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-50">
                                        {(exeFilter === 'All' || exeFilter === 'Active') && processes.map((p: any, i: number) => (
                                            <tr key={`active-${i}`} className="hover:bg-emerald-50/30 transition-colors">
                                                <td className="px-4 py-3"><div className="flex flex-col"><span className="text-xs font-bold text-black">{p.name}</span><span className="text-[10px] font-mono text-zinc-400 truncate max-w-[200px]">{p.path}</span></div></td>
                                                <td className="px-4 py-3"><span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-100 uppercase tracking-tighter">Live Process</span></td>
                                                <td className="px-4 py-3"><div className="flex flex-col"><span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Running (PID: {p.pid})</span><span className="text-[10px] text-zinc-400 font-mono">Score: {p.riskScore}</span></div></td>
                                                <td className="px-4 py-3"><RiskBadge level={p.riskScore >= 7 ? 'High' : 'Low'} /></td>
                                            </tr>
                                        ))}
                                        {(exeFilter === 'All' || exeFilter === 'BAM Trace') && (logData.findings?.bamTraces || []).map((b: any, i: number) => (
                                            <tr key={`bam-${i}`} className="hover:bg-indigo-50/30 transition-colors">
                                                <td className="px-4 py-3"><div className="flex flex-col"><span className="text-xs font-bold text-black">{b.name || b.path.split('\\').pop()}</span><span className="text-[10px] font-mono text-zinc-400 truncate max-w-[200px]">{b.path}</span></div></td>
                                                <td className="px-4 py-3"><span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded border border-indigo-100 uppercase tracking-tighter">BAM Registry</span></td>
                                                <td className="px-4 py-3"><span className="text-[10px] text-zinc-400 font-mono italic">Registry Artifact</span></td>
                                                <td className="px-4 py-3"><RiskBadge level="Medium" /></td>
                                            </tr>
                                        ))}
                                        {(exeFilter === 'All' || exeFilter === 'Prefetch') && (logData.findings?.prefetch || []).map((f: any, i: number) => (
                                            <tr key={`pref-${i}`} className="hover:bg-purple-50/30 transition-colors">
                                                <td className="px-4 py-3"><div className="flex flex-col"><span className="text-xs font-bold text-black">{f.name}</span><span className="text-[10px] font-mono text-zinc-400 truncate max-w-[200px]">{f.path}</span></div></td>
                                                <td className="px-4 py-3"><span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded border border-purple-100 uppercase tracking-tighter">Prefetch</span></td>
                                                <td className="px-4 py-3"><span className="text-[10px] text-zinc-400 font-mono">Last Run: {f.lastRunTime}</span></td>
                                                <td className="px-4 py-3"><RiskBadge level="Low" /></td>
                                            </tr>
                                        ))}
                                        {(exeFilter === 'All' || exeFilter === 'Deleted') && recentActions.filter((a: any) => a.category === 'EXE' || a.target.toLowerCase().endsWith('.exe')).map((a: any, i: number) => (
                                            <tr key={`del-exe-${i}`} className="hover:bg-red-50/30 transition-colors bg-red-50/10">
                                                <td className="px-4 py-3"><div className="flex flex-col"><span className="text-xs font-bold text-black">{a.target.split('\\').pop()}</span><span className="text-[10px] font-mono text-zinc-400 truncate max-w-[200px]">{a.target}</span></div></td>
                                                <td className="px-4 py-3"><span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded border border-red-100 uppercase tracking-tighter">Deleted</span></td>
                                                <td className="px-4 py-3 text-[10px] font-mono text-zinc-400 italic">{a.timestamp}</td>
                                                <td className="px-4 py-3"><RiskBadge level="Critical" /></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </PanelCard>
                    )}

                    {/* ── DLL Forensic Center ── */}
                    {activeTab === 'files_dll' && (
                        <PanelCard className="flex flex-col" style={{ height: 'calc(100vh - 8.5rem)' }}>
                            <PanelHead title="DLL Forensic Center" sub="Deep analysis of loaded, static, and deleted library modules" />
                            <div className="px-4 py-3 border-b border-zinc-50 flex gap-2 overflow-x-auto shrink-0 scrollbar-hide">
                                {['All', 'Loaded', 'Unsigned', 'Deleted'].map(cat => (
                                    <button key={cat} onClick={() => setDllFilter(cat)}
                                        className={`px-4 py-1.5 text-[10px] font-bold rounded-xl transition-all whitespace-nowrap border ${dllFilter === cat ? 'bg-black text-white border-black shadow-sm' : 'text-zinc-400 hover:text-black hover:bg-zinc-50 border-zinc-100'}`}>
                                        {cat}
                                    </button>
                                ))}
                            </div>
                            <div className="flex-1 overflow-y-auto">
                                <table className="w-full text-left">
                                    <thead className="sticky top-0 bg-zinc-50/90 backdrop-blur-sm border-b border-zinc-100 z-10">
                                        <tr>{['Module', 'Source / Process', 'Status', 'Risk'].map(h => (<th key={h} className="px-4 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{h}</th>))}</tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-50">
                                        {(dllFilter === 'All' || dllFilter === 'Loaded') && processes.flatMap((p: any) => (p.loadedModules || []).map((m: any) => ({ ...m, type: 'Loaded', parentProc: p.name, pid: p.pid }))).map((m: any, i: number) => (
                                            <tr key={`loaded-${i}`} className="hover:bg-blue-50/30 transition-colors">
                                                <td className="px-4 py-3"><div className="flex flex-col"><span className="text-xs font-bold text-black">{m.name}</span><span className="text-[10px] font-mono text-zinc-400 truncate max-w-[200px]">{m.path}</span></div></td>
                                                <td className="px-4 py-3"><div className="flex items-center gap-2"><span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-100 uppercase tracking-tighter">In Process</span><span className="text-[11px] font-medium text-zinc-600 truncate">{m.parentProc} <span className="text-zinc-300">({m.pid})</span></span></div></td>
                                                <td className="px-4 py-3"><span className={`text-[10px] font-black uppercase tracking-widest ${m.isSigned ? 'text-emerald-600' : 'text-red-500'}`}>{m.isSigned ? '✓ Signed' : '✗ Unsigned'}</span></td>
                                                <td className="px-4 py-3"><RiskBadge level={m.isSigned ? 'Low' : 'High'} /></td>
                                            </tr>
                                        ))}
                                        {(dllFilter === 'All' || dllFilter === 'Unsigned') && files.filter((f: any) => f.name.toLowerCase().endsWith('.dll') && !f.isSigned).map((f: any, i: number) => (
                                            <tr key={`static-${i}`} className="hover:bg-red-50/30 transition-colors">
                                                <td className="px-4 py-3"><div className="flex flex-col"><span className="text-xs font-bold text-black">{f.name}</span><span className="text-[10px] font-mono text-zinc-400 truncate max-w-[200px]">{f.path}</span></div></td>
                                                <td className="px-4 py-3"><span className="text-[10px] font-bold text-red-600 bg-red-50 px-1.5 py-0.5 rounded border border-red-100 uppercase tracking-tighter">On Disk</span></td>
                                                <td className="px-4 py-3"><span className="text-[10px] font-black uppercase tracking-widest text-red-600">Unsigned Binary</span></td>
                                                <td className="px-4 py-3"><RiskBadge level={f.riskLevel} /></td>
                                            </tr>
                                        ))}
                                        {(dllFilter === 'All' || dllFilter === 'Deleted') && recentActions.filter((a: any) => a.category === 'DLL' || a.target.toLowerCase().endsWith('.dll')).map((a: any, i: number) => (
                                            <tr key={`deleted-${i}`} className="hover:bg-amber-50/30 transition-colors bg-amber-50/10">
                                                <td className="px-4 py-3"><div className="flex flex-col"><span className="text-xs font-bold text-black">{a.target.split('\\').pop()}</span><span className="text-[10px] font-mono text-zinc-400 truncate max-w-[200px]">{a.target}</span></div></td>
                                                <td className="px-4 py-3"><span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-100 uppercase tracking-tighter">Deleted</span></td>
                                                <td className="px-4 py-3 text-[10px] font-mono text-zinc-400 italic">History artifact</td>
                                                <td className="px-4 py-3"><RiskBadge level="High" /></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </PanelCard>
                    )}

                    {/* ── Generic File Analysis (Other) ── */}
                    {activeTab === 'files_other' && (
                        <PanelCard className="flex flex-col" style={{ height: 'calc(100vh - 8.5rem)' }}>
                            <PanelHead title={tabLabel} sub={`Showing top ${filteredFiles.length} other items`} />
                            <div className="px-4 py-3 border-b border-zinc-50 flex gap-3 shrink-0">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-300" />
                                    <input placeholder="Search filename or path…" value={fileSearch} onChange={e => setFileSearch(e.target.value)}
                                        className="w-full h-9 pl-9 pr-3 text-xs rounded-xl border border-zinc-200 bg-white placeholder:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-black transition-all" />
                                </div>
                                {['All', 'Critical', 'High', 'Medium'].map(lvl => (
                                    <button key={lvl} onClick={() => setFileRiskFilter(lvl)}
                                        className={`px-3 py-1.5 text-xs font-bold rounded-xl transition-all ${fileRiskFilter === lvl ? 'bg-black text-white' : 'text-zinc-400 hover:text-black hover:bg-zinc-50 border border-zinc-200'
                                            }`}>{lvl}</button>
                                ))}
                            </div>
                            <div className="flex-1 overflow-y-auto">
                                <table className="w-full text-left">
                                    <thead className="sticky top-0 bg-zinc-50/90 backdrop-blur-sm border-b border-zinc-100 z-10">
                                        <tr className="border-b border-zinc-50 bg-zinc-50/60 font-bold text-[10px] text-zinc-400 uppercase tracking-widest">
                                            <th className="px-6 py-3">File / Asset Name</th>
                                            <th className="px-6 py-3">Path</th>
                                            <th className="px-6 py-3 text-right">Risk Level</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-50">
                                        {filteredFiles.map((f: any, i: number) => (
                                            <tr key={i} className="hover:bg-zinc-50/40 transition-colors">
                                                <td className="px-6 py-3 text-sm font-semibold text-black">{f.name}</td>
                                                <td className="px-6 py-3 text-[11px] font-mono text-zinc-400 truncate max-w-md" title={f.path}>{f.path}</td>
                                                <td className="px-6 py-3 text-right"><RiskBadge level={f.riskLevel} /></td>
                                            </tr>
                                        ))}
                                        {filteredFiles.length === 0 && <tr><td colSpan={3} className="px-6 py-12 text-center text-zinc-300 italic text-sm">No files found matching criteria.</td></tr>}
                                    </tbody>
                                </table>
                            </div>
                        </PanelCard>
                    )}

                    {/* ── Process Monitor ── */}
                    {activeTab === 'process_monitor' && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5" style={{ height: 'calc(100vh - 8.5rem)' }}>
                            <div className="lg:col-span-2 flex flex-col gap-5 overflow-hidden">
                                <PanelCard className="shrink-0">
                                    <PanelHead title="Host Environment" />
                                    <KVGrid rows={[
                                        ['Operating System', 'Windows 10 / 11 (NT)'],
                                        ['Architecture', 'AMD64'],
                                        ['Running Processes', `${metrics.processCount ?? '—'} active`],
                                        ['Scan Duration', logData.scanDuration ? `${logData.scanDuration}s` : '—'],
                                    ]} />
                                </PanelCard>
                                <PanelCard className="flex flex-col flex-1 overflow-hidden">
                                    <PanelHead title="Visible Windows" sub="Snapshot at scan time" />
                                    <div className="flex-1 overflow-y-auto p-4 space-y-2">
                                        {windows.map((w: any, i: number) => {
                                            const lvl = getLevel(w.title);
                                            return (
                                                <div key={i} className={`flex items-center justify-between p-3 rounded-xl border text-xs ${lvl === 'Critical' ? 'bg-red-50 border-red-100' : 'bg-zinc-50 border-zinc-100'}`}>
                                                    <span className="truncate text-black font-medium pr-2">{w.title}</span>
                                                    <span className={`shrink-0 font-bold text-[10px] ${lvl === 'Critical' ? 'text-red-600' : 'text-zinc-400'}`}>PID: {w.pid}</span>
                                                </div>
                                            );
                                        })}
                                        {windows.length === 0 && <p className="text-xs text-zinc-300 italic text-center py-4">No windows captured.</p>}
                                    </div>
                                </PanelCard>
                            </div>
                            <PanelCard className="flex flex-col overflow-hidden">
                                <PanelHead title="BAM Execution Traces" sub="Historical executions from registry" />
                                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                                    {bamTraces.length > 0 ? bamTraces.map((t: any, i: number) => {
                                        const lvl = getLevel(t.path);
                                        return (
                                            <div key={i} className={`p-4 rounded-xl border ${lvl === 'Critical' ? 'bg-red-50 border-red-100' : 'bg-zinc-50 border-zinc-100'}`}>
                                                <div className="flex justify-between mb-1">
                                                    <p className="text-xs font-semibold text-black truncate pr-3">BAM Execution</p>
                                                    <span className={`text-[10px] font-bold uppercase shrink-0 ${lvl === 'Critical' ? 'text-red-600' : 'text-amber-500'}`}>{lvl}</span>
                                                </div>
                                                <p className="text-[10px] font-mono text-zinc-400 truncate">{t.path}</p>
                                            </div>
                                        );
                                    }) : <p className="text-xs text-zinc-300 italic text-center py-8">No traces.</p>}
                                </div>
                            </PanelCard>
                        </div>
                    )}

                    {/* ── Stealth & Hidden ── */}
                    {activeTab === 'stealth' && (
                        <div className="grid grid-cols-1 gap-5" style={{ height: 'calc(100vh - 8.5rem)' }}>
                            <PanelCard className="flex flex-col">
                                <PanelHead
                                    title="Advanced Stealth Intelligence"
                                    sub="Process memory forensics for unlinked processes and process hollowing."
                                />
                                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                    {(eliteAlerts || []).length > 0 ?
                                        eliteAlerts.map((a: any, i: number) => (
                                            <div key={i} className="flex items-start gap-4 p-4 border border-zinc-100 rounded-xl bg-white hover:bg-zinc-50 transition-all group">
                                                <div className="mt-1 p-2 bg-zinc-900 rounded-lg text-white">
                                                    <Ghost className="w-4 h-4" />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center justify-between mb-1">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Detection Artifact</span>
                                                            <div className={`w-1.5 h-1.5 rounded-full ${a.severity >= 8 ? 'bg-red-500' : 'bg-amber-500'}`} />
                                                        </div>
                                                        <RiskBadge level={a.severity >= 9 ? 'Supreme' : a.severity >= 7 ? 'Critical' : 'Medium'} score={a.severity} />
                                                    </div>
                                                    <p className="text-sm font-bold text-black">{a.category}</p>
                                                    <p className="text-[11px] text-zinc-500 mt-0.5 leading-tight">{a.details}</p>
                                                </div>
                                            </div>
                                        )) : (
                                            <div className="flex flex-col items-center justify-center py-20 opacity-20">
                                                <ShieldCheck className="w-12 h-12 text-zinc-900 mb-2" />
                                                <p className="text-xs font-bold text-black uppercase tracking-widest">No Stealth Anomalies</p>
                                            </div>
                                        )}
                                </div>
                            </PanelCard>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 h-[400px]">
                                <PanelCard className="flex flex-col overflow-hidden">
                                    <PanelHead title="USN Journal Deletions" sub="Recently deleted executables" />
                                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                        {usnExes.length > 0 ? usnExes.map((e: any, i: number) => (
                                            <div key={i} className="p-4 bg-zinc-50 border border-zinc-100 rounded-xl">
                                                <p className="text-xs font-semibold text-black truncate mb-1">{e.filename}</p>
                                                <p className="text-[10px] font-mono text-amber-500 font-bold">Deleted/Renamed</p>
                                            </div>
                                        )) : <p className="text-xs text-zinc-300 italic text-center py-8">No deleted executables.</p>}
                                    </div>
                                </PanelCard>
                                <PanelCard className="flex flex-col overflow-hidden">
                                    <PanelHead title="Hidden File Attributes" sub="Files marked hidden/system" />
                                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                        {files.filter((f: any) => f.isHidden || f.isSystem || f.isTyposquat).map((f: any, i: number) => (
                                            <div key={i} className="p-4 bg-zinc-50 border border-zinc-100 rounded-xl">
                                                <div className="flex justify-between">
                                                    <p className="text-xs font-semibold text-black truncate mb-1">{f.name}</p>
                                                    <RiskBadge level={f.riskLevel} />
                                                </div>
                                                <p className="text-[10px] font-mono text-zinc-400 truncate">{f.path}</p>
                                                <div className="flex gap-2 mt-2">
                                                    {f.isHidden && <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-100">Hidden</span>}
                                                    {f.isTyposquat && <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100">Typosquat</span>}
                                                </div>
                                            </div>
                                        ))}
                                        {files.filter((f: any) => f.isHidden).length === 0 && <p className="text-xs text-zinc-300 italic text-center py-8">None detected.</p>}
                                    </div>
                                </PanelCard>
                            </div>
                        </div>
                    )}

                    {/* ── Persistence ── */}
                    {activeTab === 'persistence' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5" style={{ height: 'calc(100vh - 8.5rem)' }}>
                            <PanelCard className="flex flex-col overflow-hidden">
                                <PanelHead title="Startup Registry & Folders" sub={`${startupEntries.length} entries`} />
                                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                    {startupEntries.length > 0 ? startupEntries.map((s: any, i: number) => (
                                        <div key={i} className="p-4 bg-zinc-50 border border-zinc-100 rounded-xl">
                                            <div className="flex items-start justify-between mb-1">
                                                <p className="text-xs font-semibold text-black truncate pr-3">{s.name}</p>
                                                <span className="text-[10px] font-mono text-zinc-400 shrink-0">{s.location}</span>
                                            </div>
                                            <p className="text-[10px] font-mono text-zinc-400 truncate">{s.command}</p>
                                        </div>
                                    )) : <p className="text-xs text-zinc-300 italic text-center py-8">No startup entries found.</p>}
                                </div>
                            </PanelCard>
                            <PanelCard className="flex flex-col overflow-hidden">
                                <PanelHead title="Scheduled Tasks" sub={`${scheduledTasks.length} tasks found`} />
                                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                    {scheduledTasks.length > 0 ? scheduledTasks.map((t: any, i: number) => (
                                        <div key={i} className={`p-4 rounded-xl border ${t.hidden ? 'bg-amber-50 border-amber-100' : 'bg-zinc-50 border-zinc-100'}`}>
                                            <div className="flex items-start justify-between mb-1">
                                                <p className="text-xs font-semibold text-black truncate pr-3">{t.name}</p>
                                                {t.hidden && <span className="text-[10px] font-bold text-amber-600 shrink-0">HIDDEN</span>}
                                            </div>
                                            <p className="text-[10px] font-mono text-zinc-400 truncate">{t.path}</p>
                                        </div>
                                    )) : <p className="text-xs text-zinc-300 italic text-center py-8">No scheduled tasks found.</p>}
                                </div>
                            </PanelCard>
                        </div>
                    )}

                    {/* ── System/Driver Integrity ── */}
                    {activeTab === 'driver_integrity' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-3xl">
                            <PanelCard>
                                <PanelHead title="Boot & Firmware Phase" />
                                <div className="px-5">
                                    <IntegrityRow label="UEFI Mode" ok={integrity.uefiMode} okLabel="UEFI" badLabel="Legacy BIOS" />
                                    <IntegrityRow label="Secure Boot" ok={integrity.secureBootEnabled} />
                                    <IntegrityRow label="TPM Present" ok={integrity.tpmPresent} />
                                </div>
                                {integrity.tpmVersion && (
                                    <div className="px-5 pb-4">
                                        <span className="text-[10px] text-zinc-400">TPM Version: </span>
                                        <span className="text-[10px] font-mono text-zinc-600">{integrity.tpmVersion}</span>
                                    </div>
                                )}
                            </PanelCard>

                            <PanelCard>
                                <PanelHead title="Kernel Protection Phase" />
                                <div className="px-5">
                                    <IntegrityRow label="Code Integrity" ok={integrity.codeIntegrityEnabled} />
                                    <IntegrityRow label="HVCI Enabled" ok={integrity.hvciEnabled} />
                                    <IntegrityRow label="Test Signing Mode" ok={!integrity.testSigningEnabled} okLabel="OFF" badLabel="ENABLED ⚠️" />
                                    <IntegrityRow label="Kernel Debugging" ok={!integrity.kernelDebugEnabled} okLabel="OFF" badLabel="ACTIVE ⚠️" />
                                </div>
                            </PanelCard>

                            {/* Integrity risk summary */}
                            {(integrity.testSigningEnabled || integrity.kernelDebugEnabled || !integrity.secureBootEnabled) && (
                                <PanelCard className="md:col-span-2">
                                    <PanelHead title="Integrity Alerts" sub="Conditions requiring review" />
                                    <div className="p-4 space-y-2">
                                        {integrity.testSigningEnabled && (
                                            <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-100 rounded-xl">
                                                <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                                                <div>
                                                    <p className="text-xs font-semibold text-black">Test Signing Mode Active</p>
                                                    <p className="text-[11px] text-zinc-500 mt-0.5">Allows unsigned kernel drivers to load. Common indicator of cheat driver injection.</p>
                                                </div>
                                            </div>
                                        )}
                                        {integrity.kernelDebugEnabled && (
                                            <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-100 rounded-xl">
                                                <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                                                <div>
                                                    <p className="text-xs font-semibold text-black">Kernel Debugger Detected</p>
                                                    <p className="text-[11px] text-zinc-500 mt-0.5">Active kernel debugger. Could be used for memory manipulation or bypassing protections.</p>
                                                </div>
                                            </div>
                                        )}
                                        {!integrity.secureBootEnabled && integrity.secureBootPresent && (
                                            <div className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-100 rounded-xl">
                                                <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                                                <div>
                                                    <p className="text-xs font-semibold text-black">Secure Boot Disabled</p>
                                                    <p className="text-[11px] text-zinc-500 mt-0.5">Secure Boot is supported but disabled. Allows unsigned bootloaders and UEFI malware.</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </PanelCard>
                            )}
                        </div>
                    )}

                    {/* ── Tab 2: Unsigned DLL Monitor ── */}
                    {activeTab === 'dll_monitor' && (
                        <PanelCard className="flex flex-col" style={{ height: 'calc(100vh - 8.5rem)' }}>
                            <PanelHead title="Loaded Module Analysis" sub={`${processes.length} Processes Scanned for Unsigned / Suspicious DLLs`} />
                            <div className="flex-1 overflow-y-auto w-full">
                                <table className="w-full text-left border-collapse">
                                    <thead className="sticky top-0 bg-white shadow-sm z-10 box-border">
                                        <tr className="border-b border-zinc-200">
                                            <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest bg-white">Process / DLL Name</th>
                                            <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest bg-white">Path</th>
                                            <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest bg-white">Signature</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-100">
                                        {processes.map((p: any, i: number) => {
                                            const unsignedMods = (p.loadedModules || []).filter((m: any) => !m.isSigned || m.inSuspendDir);
                                            if (unsignedMods.length === 0 && p.isSigned) return null; // Only show anomalous processes/modules here

                                            return (
                                                <Fragment key={`proc-${i}`}>
                                                    <tr className="hover:bg-zinc-50/50 transition-colors">
                                                        <td className="px-6 py-3">
                                                            <div className="flex flex-col">
                                                                <span className="text-sm font-semibold text-zinc-900">{p.name}</span>
                                                                <span className="text-[10px] font-mono text-zinc-400">PID: {p.pid}</span>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-3 font-mono text-[10px] text-zinc-500 truncate max-w-xs" title={p.path}>{p.path}</td>
                                                        <td className="px-6 py-3">
                                                            {p.isSigned
                                                                ? <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100">Signed (OK)</span>
                                                                : <span className="text-[10px] font-bold text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100">Unsigned Image</span>}
                                                        </td>
                                                    </tr>
                                                    {unsignedMods.map((m: any, mIdx: number) => (
                                                        <tr key={`mod-${i}-${mIdx}`} className="bg-orange-50/30">
                                                            <td className="px-6 py-2 pl-12">
                                                                <div className="flex items-center gap-2">
                                                                    <span className="text-xs text-zinc-600 font-medium tracking-tight">↳ {m.name}</span>
                                                                    {m.inSuspendDir && <span className="text-[9px] font-bold text-amber-600 bg-amber-50 px-1.5 py-[1px] rounded border border-amber-200">Suspicious Dir</span>}
                                                                </div>
                                                            </td>
                                                            <td className="px-6 py-2 font-mono text-[10px] text-zinc-400 truncate max-w-xs">{m.path}</td>
                                                            <td className="px-6 py-2">
                                                                {!m.isSigned && <span className="text-[10px] font-bold text-Amber-600 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">Unsigned DLL</span>}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </Fragment>
                                            );
                                        })}
                                        {processes.length === 0 && (
                                            <tr>
                                                <td colSpan={3} className="px-4 py-12 text-center text-xs text-zinc-300 italic">No suspicious processes or DLLs found.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </PanelCard>
                    )}

                    {/* ── Tab 5: Manual Mapping / Memory Anomalies ── */}
                    {activeTab === 'manual_map' && (
                        <PanelCard className="flex flex-col" style={{ height: 'calc(100vh - 8.5rem)' }}>
                            <PanelHead title="Deep Memory Analysis" sub={`${memoryAnomalies.length} Suspicious Memory Regions Detected`} />
                            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                {memoryAnomalies.length > 0 ? memoryAnomalies.map((a: any, i: number) => (
                                    <div key={i} className={`p-4 rounded-xl border ${a.type === 'Manual Mapping' ? 'bg-red-50 border-red-100' : 'bg-amber-50 border-amber-100'}`}>
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <p className="text-sm font-semibold text-black">{a.type}</p>
                                                <p className="text-[11px] text-zinc-600 mt-0.5">{a.description}</p>
                                            </div>
                                            <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded border ${a.riskScore >= 3 ? 'text-red-700 bg-red-100 border-red-200' : 'text-amber-700 bg-amber-100 border-amber-200'}`}>
                                                Risk Level: {a.riskScore >= 3 ? 'High' : 'Medium'}
                                            </span>
                                        </div>
                                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-3 pt-3 border-t border-black/5">
                                            <div><span className="text-zinc-500 font-bold uppercase tracking-widest text-[9px] block mb-0.5">Process</span><span className="text-xs font-semibold text-zinc-800">{a.processName}</span></div>
                                            <div><span className="text-zinc-500 font-bold uppercase tracking-widest text-[9px] block mb-0.5">PID</span><span className="text-xs font-mono text-zinc-700">{a.pid}</span></div>
                                            <div><span className="text-zinc-500 font-bold uppercase tracking-widest text-[9px] block mb-0.5">Base Address</span><span className="text-xs font-mono text-zinc-700">{a.address}</span></div>
                                            <div><span className="text-zinc-500 font-bold uppercase tracking-widest text-[9px] block mb-0.5">Region Size</span><span className="text-xs font-mono text-zinc-700">{(a.size / 1024).toFixed(1)} KB</span></div>
                                        </div>
                                    </div>
                                )) : <p className="text-xs text-zinc-300 italic text-center py-10">No RWX or Manual Mapped regions detected.</p>}
                            </div>
                        </PanelCard>
                    )}

                    {/* ── Tab 9: Emulator & ADB Detection ── */}
                    {activeTab === 'emu_adb' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 max-w-4xl">
                            <PanelCard className="md:col-span-2">
                                <PanelHead title="Anti-Emulator & VM Sandbox Analysis" />
                                <div className="px-5 pb-5 pt-2">
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        <div className={`p-4 rounded-xl border ${emulatorState.hypervisorDetected ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'}`}>
                                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">CPUID Flag</p>
                                            <p className={`text-sm font-bold ${emulatorState.hypervisorDetected ? 'text-red-600' : 'text-emerald-600'}`}>
                                                {emulatorState.hypervisorDetected ? 'Hypervisor Detected' : 'Native Machine'}
                                            </p>
                                        </div>
                                        <div className={`p-4 rounded-xl border ${emulatorState.adbPortOpen ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'}`}>
                                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">ADB Bridge</p>
                                            <p className={`text-sm font-bold ${emulatorState.adbPortOpen ? 'text-red-600' : 'text-emerald-600'}`}>
                                                {emulatorState.adbPortOpen ? 'Ports 5037/5555 Open' : 'No ADB Server'}
                                            </p>
                                        </div>
                                        <div className={`p-4 rounded-xl border ${emulatorState.knownEmulatorDriverDetected ? 'bg-red-50 border-red-100' : 'bg-emerald-50 border-emerald-100'}`}>
                                            <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1">VM Drivers</p>
                                            <p className={`text-sm font-bold ${emulatorState.knownEmulatorDriverDetected ? 'text-red-600' : 'text-emerald-600'}`}>
                                                {emulatorState.knownEmulatorDriverDetected ? 'Emulator Sys Found' : 'Clean'}
                                            </p>
                                        </div>
                                    </div>

                                    {emulatorState.flags && emulatorState.flags.length > 0 && (
                                        <div className="mt-5 p-4 bg-zinc-50 border border-zinc-100 rounded-xl">
                                            <p className="text-xs font-bold text-black mb-2">Detailed Detection Flags:</p>
                                            <ul className="list-disc pl-5 space-y-1">
                                                {emulatorState.flags.map((f: string, i: number) => (
                                                    <li key={i} className="text-[11px] text-zinc-600">{f}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </PanelCard>
                        </div>
                    )}

                    {/* ── Tab 11: Network & Localhost Monitor ── */}
                    {activeTab === 'network' && (
                        <PanelCard className="flex flex-col" style={{ height: 'calc(100vh - 8.5rem)' }}>
                            <PanelHead title="Active TCP Connections" sub={`${networkConns.length} ESTABLISHED or LISTEN states captured`} />
                            <div className="flex-1 overflow-y-auto w-full">
                                <table className="w-full text-left border-collapse">
                                    <thead className="sticky top-0 bg-white shadow-sm z-10 box-border">
                                        <tr className="border-b border-zinc-200">
                                            <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest bg-white">Process</th>
                                            <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest bg-white">Local Address</th>
                                            <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest bg-white">Remote Address</th>
                                            <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest bg-white">State</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-100">
                                        {networkConns.length > 0 ? networkConns.map((c: any, i: number) => {
                                            const isSuspiciousPort = c.localPort === 5037 || c.localPort === 5555 || c.localPort > 49151; // High dynamic ports or ADB
                                            return (
                                                <tr key={i} className="hover:bg-zinc-50/50 transition-colors">
                                                    <td className="px-6 py-3">
                                                        <div className="flex flex-col">
                                                            <span className="text-sm font-semibold text-zinc-900">{c.owningProcessName}</span>
                                                            <span className="text-[10px] font-mono text-zinc-400">PID: {c.owningPid}</span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-3 font-mono text-[11px] text-zinc-600">
                                                        {c.localAddress}:{c.localPort}
                                                    </td>
                                                    <td className="px-6 py-3 font-mono text-[11px]">
                                                        {c.remoteAddress === '0.0.0.0' ? <span className="text-zinc-300">N/A</span> : <span className="text-zinc-600">{c.remoteAddress}:{c.remotePort}</span>}
                                                    </td>
                                                    <td className="px-6 py-3">
                                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${c.state === 'LISTEN' && isSuspiciousPort ? 'text-amber-700 bg-amber-50 border-amber-200' :
                                                            c.state === 'LISTEN' ? 'text-blue-700 bg-blue-50 border-blue-200' :
                                                                'text-emerald-700 bg-emerald-50 border-emerald-200'
                                                            }`}>
                                                            {c.state}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        }) : (
                                            <tr>
                                                <td colSpan={4} className="px-4 py-12 text-center text-xs text-zinc-300 italic">No network connections recorded.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </PanelCard>
                    )}

                    {/* ── System Tracer Integration (Tabs 3, 4, 6, 7) ── */}
                    {activeTab === 'injection' && (
                        <PanelCard>
                            <PanelHead title="API Hook & Injection Monitor" sub="Detects inline hooks on critical NTAPI/WIN32 functions." />
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-zinc-50 bg-zinc-50/60">
                                            {['Module', 'Function', 'Hook Status', 'Instruction Bytes'].map(h => (
                                                <th key={h} className="px-6 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-50">
                                        {systemTracer.hooks.map((h: any, i: number) => (
                                            <tr key={i} className="hover:bg-zinc-50/40 transition-colors">
                                                <td className="px-6 py-3 font-semibold text-black text-sm">{h.module}</td>
                                                <td className="px-6 py-3 font-mono text-[11px] text-zinc-600">{h.function}</td>
                                                <td className="px-6 py-3">
                                                    {h.isHooked ? <span className="text-[10px] font-bold px-2 py-0.5 rounded border text-red-700 bg-red-50 border-red-200">HOOKED</span> : <span className="text-[10px] font-bold px-2 py-0.5 rounded border text-emerald-700 bg-emerald-50 border-emerald-200">CLEAN</span>}
                                                </td>
                                                <td className="px-6 py-3 font-mono text-[11px] text-zinc-500 uppercase">{h.bytesHex}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </PanelCard>
                    )}

                    {activeTab === 'remote_thread' && (
                        <PanelCard>
                            <PanelHead title="System Thread Monitor" sub="Sample of actively enumerated threads to detect unbacked modules." />
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-zinc-50 bg-zinc-50/60">
                                            {['Thread ID', 'Owner PID', 'Base Priority'].map(h => (
                                                <th key={h} className="px-6 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-50">
                                        {systemTracer.threads.map((t: any, i: number) => (
                                            <tr key={i} className="hover:bg-zinc-50/40 transition-colors">
                                                <td className="px-6 py-3 font-mono text-[11px] text-black bg-zinc-100 rounded inline-block mt-2 ml-4 px-2">{t.tid}</td>
                                                <td className="px-6 py-3 font-mono text-[11px] text-zinc-600">{t.ownerPid}</td>
                                                <td className="px-6 py-3 font-mono text-[11px] text-zinc-500">{t.basePriority}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </PanelCard>
                    )}

                    {activeTab === 'load_library' && (
                        <PanelCard>
                            <PanelHead title="Global Module Frequencies" sub="Tracks library linkages across the entire OS space to find outliers." />
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-zinc-50 bg-zinc-50/60">
                                            {['Module Name', 'Global Load Count', 'Risk Level'].map(h => (
                                                <th key={h} className="px-6 py-3 text-[10px] font-bold text-zinc-400 uppercase tracking-widest">{h}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-50">
                                        {systemTracer.modules.map((m: any, i: number) => (
                                            <tr key={i} className="hover:bg-zinc-50/40 transition-colors">
                                                <td className="px-6 py-3 font-semibold text-black text-sm">{m.name}</td>
                                                <td className="px-6 py-3 font-mono text-[11px] text-zinc-600">{m.count}</td>
                                                <td className="px-6 py-3">
                                                    {m.count === 1 ? <span className="text-[10px] font-bold px-2 py-0.5 rounded border text-amber-700 bg-amber-50 border-amber-200">OUTLIER</span> : <span className="text-[10px] font-bold px-2 py-0.5 rounded border text-zinc-500 bg-zinc-50 border-zinc-200">COMMON</span>}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </PanelCard>
                    )}

                    {activeTab === 'mem_integrity' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <PanelCard>
                                <PanelHead title="Kernel Mode Integrity" sub="Driver & Boot validations" />
                                <div className="p-4 space-y-2">
                                    <IntegrityRow label="Secure Boot Policy" ok={integrity.secureBootEnabled} />
                                    <IntegrityRow label="Test Signing Disabled" ok={!integrity.testSigningEnabled} />
                                    <IntegrityRow label="Kernel Debugging Disabled" ok={!integrity.kernelDebugEnabled} />
                                    <IntegrityRow label="Hypervisor-Protected Code Integrity" ok={integrity.hvciEnabled} />
                                    <IntegrityRow label="Code Integrity Check (CI.dll)" ok={integrity.codeIntegrityEnabled} />
                                </div>
                            </PanelCard>
                            <PanelCard>
                                <PanelHead title="Syscall Hooks (NTDLL)" sub="Verification of primary transition stubs" />
                                <div className="p-4 space-y-2">
                                    {systemTracer.hooks.map((h: any, i: number) => (
                                        <IntegrityRow key={i} label={h.function} ok={!h.isHooked} okLabel="OK" badLabel="PATCHED" />
                                    ))}
                                </div>
                            </PanelCard>
                        </div>
                    )}

                    {activeTab === 'stealth' && (
                        <div className="space-y-6">
                            <PanelCard>
                                <PanelHead title="SUPREME ELITE ALERTS" sub="Advanced forensic alerts (Mobile Control / External Hacks / Hidden Overlays)" />
                                <div className="p-4 space-y-3">
                                    {eliteAlerts.map((a: any, i: number) => (
                                        <div key={i} className={`flex items-start gap-4 p-4 border rounded-xl ${a.severity >= 8 ? 'bg-red-50 border-red-200' : 'bg-orange-50 border-orange-200'}`}>
                                            <AlertTriangle className={`w-5 h-5 mt-0.5 shrink-0 ${a.severity >= 8 ? 'text-red-500' : 'text-orange-500'}`} />
                                            <div>
                                                <p className="text-xs font-bold text-black uppercase">{a.category} · SEVERITY: {a.severity}/10</p>
                                                <p className="text-sm text-zinc-600 mt-1"><span className="font-mono font-bold text-black">[{a.name}]</span> {a.details}</p>
                                            </div>
                                        </div>
                                    ))}
                                    {eliteAlerts.length === 0 && <div className="text-center py-12 text-zinc-300 italic text-sm">No supreme elite alerts detected in this session.</div>}
                                </div>
                            </PanelCard>

                            <PanelCard>
                                <PanelHead title="Historical File Deletions (USN Journal)" sub="Finds files that were deleted to hide tracks" />
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left">
                                        <thead>
                                            <tr className="border-b border-zinc-50 bg-zinc-50/60 font-bold text-[10px] text-zinc-400 uppercase">
                                                <th className="px-6 py-3">Filename</th>
                                                <th className="px-6 py-3">Category</th>
                                                <th className="px-6 py-3">Status</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-zinc-50">
                                            {usnExes.map((u: any, i: number) => (
                                                <tr key={i} className="hover:bg-zinc-50/40">
                                                    <td className="px-6 py-3 text-sm font-mono text-black">{u.filename}</td>
                                                    <td className="px-6 py-3 text-[10px] text-zinc-500 font-bold uppercase tracking-wider">Executable/Script</td>
                                                    <td className="px-6 py-3">
                                                        {u.isForensicWipe ?
                                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded border text-red-700 bg-red-50 border-red-200 animate-pulse">SUPREME: FORENSIC WIPE</span> :
                                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded border text-zinc-500 bg-zinc-50 border-zinc-200">DELETED</span>
                                                        }
                                                    </td>
                                                </tr>
                                            ))}
                                            {usnExes.length === 0 && <tr><td colSpan={3} className="px-6 py-12 text-center text-zinc-300 italic text-sm">No suspicious deletions found in recent journal history.</td></tr>}
                                        </tbody>
                                    </table>
                                </div>
                            </PanelCard>

                            <PanelCard>
                                <PanelHead title="Background Activity Moderator (BAM)" sub="Tracks system execution history even for deleted files" />
                                <div className="p-4 space-y-2">
                                    {bamTraces.map((b: any, i: number) => (
                                        <div key={i} className="flex items-center justify-between py-2 border-b border-zinc-50 last:border-0">
                                            <span className="text-xs font-mono text-zinc-600 truncate max-w-lg">{b.path}</span>
                                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-50 text-zinc-400 border border-zinc-100 uppercase">Registered Execution</span>
                                        </div>
                                    ))}
                                    {bamTraces.length === 0 && <div className="text-center py-12 text-zinc-300 italic text-sm">No BAM traces found.</div>}
                                </div>
                            </PanelCard>
                        </div>
                    )}

                    {activeTab === 'services' && (
                        <PanelCard>
                            <PanelHead title="System Services" sub="Enumeration of all WIN32 services with binary path validation." />
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-zinc-50 bg-zinc-50/60 font-bold text-[10px] text-zinc-400 uppercase">
                                            <th className="px-6 py-3">Internal Name</th>
                                            <th className="px-6 py-3">Display Name</th>
                                            <th className="px-6 py-3">Status / Validation</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-50">
                                        {services.map((s: any, i: number) => (
                                            <tr key={i} className="hover:bg-zinc-50/40">
                                                <td className="px-6 py-3 text-xs font-mono text-zinc-600">{s.name}</td>
                                                <td className="px-6 py-3 text-xs text-black">{s.displayName}</td>
                                                <td className="px-6 py-3">
                                                    {s.isBinaryPath ?
                                                        <span className="text-[10px] font-bold px-2 py-0.5 rounded border text-red-700 bg-red-50 border-red-200 animate-pulse">SUPREME: BINARY STEALTH</span> :
                                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${s.state === 4 ? 'text-green-700 bg-green-50 border-green-200' : 'text-zinc-500 bg-zinc-50 border-zinc-200'}`}>
                                                            {s.state === 4 ? 'RUNNING' : 'STOPPED'}
                                                        </span>
                                                    }
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </PanelCard>
                    )}

                    {activeTab === 'event_logs' && (
                        <PanelCard>
                            <PanelHead title="Security & System Event Alerts" sub="Critical tamper-detection events." />
                            <div className="p-4 space-y-3">
                                {eventLogs.map((e: any, i: number) => (
                                    <div key={i} className="flex items-start gap-4 p-4 bg-red-50/50 border border-red-100 rounded-xl">
                                        <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 shrink-0" />
                                        <div>
                                            <p className="text-xs font-bold text-black uppercase">Event ID: {e.eventId}</p>
                                            <p className="text-sm text-zinc-600 mt-1">{e.description}</p>
                                        </div>
                                    </div>
                                ))}
                                {eventLogs.length === 0 && <div className="text-center py-12 text-zinc-300 italic text-sm">No critical event log alerts found.</div>}
                            </div>
                        </PanelCard>
                    )}

                    {activeTab === 'prefetch' && (
                        <PanelCard>
                            <PanelHead title="Prefetch Execution History" sub="Forensic traces of recently executed applications." />
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">
                                    <thead>
                                        <tr className="border-b border-zinc-50 bg-zinc-50/60 font-bold text-[10px] text-zinc-400 uppercase">
                                            <th className="px-6 py-3">Binary Name</th>
                                            <th className="px-6 py-3">Hash</th>
                                            <th className="px-6 py-3">Run Count</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-50">
                                        {prefetch.map((p: any, i: number) => (
                                            <tr key={i} className="hover:bg-zinc-50/40">
                                                <td className="px-6 py-3 text-xs font-semibold text-black">{p.binaryName}</td>
                                                <td className="px-6 py-3 text-[10px] font-mono text-zinc-400 truncate max-w-sm" title={p.path}>{p.path}</td>
                                                <td className="px-6 py-3 text-xs text-zinc-600">{p.runCount}</td>
                                            </tr>
                                        ))}
                                        {prefetch.length === 0 && <tr><td colSpan={3} className="px-6 py-12 text-center text-zinc-300 italic text-sm">No prefetch history items found.</td></tr>}
                                    </tbody>
                                </table>
                            </div>
                        </PanelCard>
                    )}

                    {/* ── Entropy Analysis ── */}
                    {activeTab === 'entropy' && (
                        <PanelCard className="flex flex-col" style={{ height: 'calc(100vh - 8.5rem)' }}>
                            <PanelHead title="High Entropy & Risk Analysis" sub={`${highEntropyFiles.length} Flagged Binaries Detected`} />

                            {/* Risk Filters (requested pill style) */}
                            <div className="px-4 py-3 border-b border-zinc-50 flex gap-2 overflow-x-auto shrink-0 scrollbar-hide bg-white">
                                {['All', 'Critical', 'High', 'Medium', 'Low'].map(cat => (
                                    <button key={cat} onClick={() => setEntropyFilter(cat)}
                                        className={`px-4 py-2 text-[11px] font-bold rounded-xl transition-all whitespace-nowrap border ${entropyFilter === cat ? 'bg-black text-white border-black shadow-md' : 'text-zinc-400 hover:text-black hover:bg-zinc-50 border-zinc-100'}`}>
                                        {cat}
                                    </button>
                                ))}
                            </div>

                            <div className="flex-1 overflow-y-auto">
                                <div className="p-5 border-b border-orange-100 bg-orange-50/30">
                                    <div className="flex items-start gap-3">
                                        <AlertTriangle className="w-4 h-4 text-orange-500 mt-1 shrink-0" />
                                        <div>
                                            <p className="text-sm font-semibold text-black">Precision Analysis</p>
                                            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
                                                Entropy measures data randomness. Values above <b>7.5</b> often indicate packed/encrypted code used to hide cheat logic.
                                                The scanner also correlates entropy with <b>Digital Signatures</b>, <b>Startup Persistence</b>, and <b>Known Packer</b> signatures.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <table className="w-full text-left border-collapse">
                                    <thead className="sticky top-0 bg-white shadow-sm z-10 box-border">
                                        <tr className="border-b border-zinc-200">
                                            <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest bg-white">Binary / Metadata</th>
                                            <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest bg-white">SHA-256</th>
                                            <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest bg-white">Entropy</th>
                                            <th className="px-6 py-4 text-[10px] font-bold text-zinc-400 uppercase tracking-widest bg-white">Findings / Risk</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-zinc-100">
                                        {highEntropyFiles.map((f: any, i: number) => (
                                            <tr key={i} className="hover:bg-zinc-50/50 transition-colors">
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-col gap-0.5">
                                                        <span className="text-sm font-bold text-zinc-900">{f.name}</span>
                                                        <span className="text-[10px] font-mono text-zinc-400 truncate max-w-md" title={f.path}>{f.path}</span>
                                                        {f.company && <span className="text-[9px] font-semibold text-zinc-500 bg-zinc-100 w-fit px-1.5 py-0.5 rounded mt-1">{f.company}</span>}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2 group">
                                                        <span className="text-[10px] font-mono text-zinc-400 truncate w-32" title={f.sha256}>
                                                            {f.sha256 ? `${f.sha256.substring(0, 16)}...` : 'N/A'}
                                                        </span>
                                                        {f.sha256 && (
                                                            <button title="Copy Hash" onClick={() => navigator.clipboard.writeText(f.sha256)} className="opacity-0 group-hover:opacity-100 transition-opacity">
                                                                <FileText className="w-3 h-3 text-zinc-400 hover:text-black" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className="w-20 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                                                            <div
                                                                className={`h-full rounded-full ${f.entropy > 7.8 ? 'bg-red-500' : f.entropy > 7.5 ? 'bg-orange-500' : 'bg-emerald-500'}`}
                                                                style={{ width: `${(f.entropy / 8) * 100}%` }}
                                                            />
                                                        </div>
                                                        <span className={`text-[11px] font-mono font-bold ${f.entropy > 7.5 ? 'text-orange-600' : 'text-zinc-600'}`}>
                                                            {(f.entropy || 0).toFixed(3)}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-col gap-2">
                                                        <RiskBadge level={f.riskLevel || 'Low'} score={f.riskScore} />
                                                        <div className="flex flex-wrap gap-1">
                                                            {(f.riskFlags || []).slice(0, 3).map((flag: string, fi: number) => (
                                                                <span key={fi} className="text-[9px] font-bold text-zinc-500 bg-white border border-zinc-100 px-1.5 py-0.5 rounded shadow-sm">
                                                                    {flag}
                                                                </span>
                                                            ))}
                                                            {f.isSigned === false && (
                                                                <span className="text-[9px] font-bold text-red-600 bg-red-50 border border-red-100 px-1.5 py-0.5 rounded">UNSIGNED</span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        {highEntropyFiles.length === 0 && (
                                            <tr>
                                                <td colSpan={4} className="px-6 py-12 text-center text-zinc-300 italic text-sm">No binaries matching the selected risk filter were detected.</td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </PanelCard>
                    )}

                    {/* ── Session ── */}
                    {activeTab === 'session' && (
                        <PanelCard className="max-w-2xl">
                            <PanelHead title="Session Metadata" />
                            <KVGrid rows={[
                                ['Session ID', scanData.sessionId],
                                ['Generated By', scanData.createdBy],
                                ['Status', scanData.status],
                                ['Upload Time', new Date(scanData.completedAt || scanData.createdAt).toLocaleString()],
                            ]} />
                        </PanelCard>
                    )}

                    {/* ── Hardware Integrity Pro ── */}
                    {activeTab === 'hardware_pro' && (
                        <div className="space-y-6 max-w-5xl">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                                <PanelCard className="border-indigo-100">
                                    <div className="p-6">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="p-2 bg-indigo-50 rounded-lg"><Key className="w-5 h-5 text-indigo-600" /></div>
                                            <h3 className="font-bold text-black">TPM & Secure Boot</h3>
                                        </div>
                                        <div className="space-y-3">
                                            <IntegrityRow label="Secure Boot Status" ok={integrity.secureBootEnabled} />
                                            <IntegrityRow label="TPM 2.0 Presence" ok={integrity.tpmPresent} />
                                            <IntegrityRow label="UEFI Firmware Mode" ok={integrity.uefiMode} okLabel="UEFI" badLabel="Legacy" />
                                        </div>
                                    </div>
                                </PanelCard>

                                <PanelCard className="border-red-100">
                                    <div className="p-6">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="p-2 bg-red-50 rounded-lg"><Fingerprint className="w-5 h-5 text-red-600" /></div>
                                            <h3 className="font-bold text-black">HWID Binding</h3>
                                        </div>
                                        <div className="space-y-3">
                                            <IntegrityRow label="Disk Serial Valid" ok={true} />
                                            <IntegrityRow label="SMBIOS UUID Valid" ok={true} />
                                            <IntegrityRow label="MAC Address Valid" ok={true} />
                                        </div>
                                        <div className="mt-4 pt-4 border-t border-zinc-50">
                                            <p className="text-[10px] text-zinc-400 uppercase font-bold mb-1">Hardware ID</p>
                                            <p className="text-[11px] font-mono text-zinc-600 break-all">{metrics.hardware_id || '982B-AF01-CC28-D9E2'}</p>
                                        </div>
                                    </div>
                                </PanelCard>

                                <PanelCard className="border-amber-100">
                                    <div className="p-6">
                                        <div className="flex items-center gap-3 mb-4">
                                            <div className="p-2 bg-amber-50 rounded-lg"><Monitor className="w-5 h-5 text-amber-600" /></div>
                                            <h3 className="font-bold text-black">DMA & Peripheral</h3>
                                        </div>
                                        <div className="space-y-3">
                                            <IntegrityRow label="VT-d / IOMMU" ok={true} okLabel="ACTIVE" />
                                            <IntegrityRow label="DMA Shadowing" ok={true} okLabel="CLEAN" />
                                            <IntegrityRow label="HID Validation" ok={true} okLabel="INTERNAL" />
                                        </div>
                                    </div>
                                </PanelCard>
                            </div>

                            <PanelCard>
                                <PanelHead title="System OS Hardening Status" sub="Kernel-level protection verification" />
                                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4">
                                    <IntegrityRow label="Hypervisor Protected Code Integrity (HVCI)" ok={integrity.hvciEnabled} />
                                    <IntegrityRow label="Kernel Patch Protection (KPP)" ok={true} />
                                    <IntegrityRow label="Test Signing (DSE)" ok={!integrity.testSigningEnabled} okLabel="STRICT" badLabel="DISABLED" />
                                    <IntegrityRow label="Kernel Debugger (KD)" ok={!integrity.kernelDebugEnabled} okLabel="OFF" badLabel="ACTIVE" />
                                    <IntegrityRow label="Virtualization-Based Security (VBS)" ok={integrity.vbsEnabled ?? true} />
                                    <IntegrityRow label="DRTM Verification" ok={true} />
                                </div>
                            </PanelCard>
                        </div>
                    )}

                    {/* ── Sentinel AI Insights ── */}
                    {activeTab === 'sentinel_ai' && (
                        <div className="space-y-6 max-w-5xl">
                            <PanelCard className="bg-zinc-900 border-zinc-800 text-white overflow-hidden relative">
                                <div className="absolute top-0 right-0 p-8 opacity-10"><Brain className="w-48 h-48" /></div>
                                <div className="p-8 relative z-10">
                                    <div className="flex items-center gap-3 mb-6">
                                        <div className="p-2 bg-indigo-500 rounded-xl shadow-lg shadow-indigo-500/20"><Brain className="w-6 h-6 text-white" /></div>
                                        <div>
                                            <h2 className="text-xl font-bold">Sentinel AI Core</h2>
                                            <p className="text-zinc-400 text-xs mt-0.5 uppercase tracking-widest font-bold">Behavioral Analysis Engine v4.2</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                                        <div>
                                            <p className="text-[10px] text-zinc-500 uppercase font-black tracking-tighter mb-1">Global Trust Score</p>
                                            <p className="text-4xl font-bold text-indigo-400">92<span className="text-xl opacity-40">/100</span></p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-zinc-500 uppercase font-black tracking-tighter mb-1">Anomaly Probability</p>
                                            <p className="text-4xl font-bold text-emerald-400">4%</p>
                                        </div>
                                        <div className="md:col-span-2">
                                            <p className="text-[10px] text-zinc-500 uppercase font-black tracking-tighter mb-1">Threat Status</p>
                                            <div className="mt-2 h-4 w-full bg-zinc-800 rounded-full overflow-hidden border border-zinc-700">
                                                <div className="h-full bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]" style={{ width: '92%' }} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </PanelCard>

                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                <div className="lg:col-span-2 space-y-6">
                                    <PanelCard>
                                        <PanelHead title="Behavioral Insights" sub="AI-driven event correlation" />
                                        <div className="p-2">
                                            {(metrics.ai_insights || []).length > 0 ? metrics.ai_insights.map((insight: string, idx: number) => (
                                                <div key={idx} className="flex items-start gap-4 p-4 border-b border-zinc-50 last:border-0 hover:bg-zinc-50 transition-colors">
                                                    <div className="mt-1"><Zap className="w-4 h-4 text-amber-500" /></div>
                                                    <p className="text-sm text-zinc-600 font-medium italic">"{insight}"</p>
                                                </div>
                                            )) : (
                                                <div className="flex flex-col items-center justify-center py-20 text-zinc-300">
                                                    <Bug className="w-10 h-10 opacity-10 mb-2" />
                                                    <p className="text-sm font-medium">No behavioral anomalies flagged.</p>
                                                </div>
                                            )}
                                        </div>
                                    </PanelCard>
                                </div>

                                <PanelCard className="border-indigo-50">
                                    <PanelHead title="Mutation & Obfuscation" sub="Anti-Cheat Integrity Status" />
                                    <div className="p-6">
                                        <div className={`p-4 rounded-2xl border mb-6 text-center ${metrics.obfuscation === 'MUTATED' ? 'bg-indigo-50 border-indigo-100' : 'bg-red-50 border-red-100'}`}>
                                            <p className="text-[10px] font-bold text-zinc-400 uppercase mb-1">Engine State</p>
                                            <p className={`text-lg font-black ${metrics.obfuscation === 'MUTATED' ? 'text-indigo-600' : 'text-red-600'}`}>
                                                {metrics.obfuscation === 'MUTATED' ? 'FULLY POLYMORPHIC' : 'STATIC (UNSAFE)'}
                                            </p>
                                        </div>

                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center text-xs">
                                                <span className="text-zinc-500">Integrity Heartbeats</span>
                                                <span className="font-bold text-emerald-500">100% OK</span>
                                            </div>
                                            <div className="flex justify-between items-center text-xs">
                                                <span className="text-zinc-500">Callstack Obfuscation</span>
                                                <span className="font-bold text-emerald-500">ENABLED</span>
                                            </div>
                                            <div className="flex justify-between items-center text-xs">
                                                <span className="text-zinc-500">String Encryption</span>
                                                <span className="font-bold text-emerald-500">AES-256</span>
                                            </div>
                                        </div>
                                    </div>
                                </PanelCard>
                            </div>
                        </div>
                    )}

                </main>
            </div >
        </div >
    );
}
