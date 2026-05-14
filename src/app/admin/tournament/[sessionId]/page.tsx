"use client"
import { useState, useEffect } from "react"
import { Shield, AlertTriangle, Monitor, Info, ArrowLeft, CheckCircle2, XCircle, Activity } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useParams, useRouter } from "next/navigation"

export default function SessionDetail() {
    const { sessionId } = useParams()
    const router = useRouter()
    const [data, setData] = useState<any>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchData()
        const interval = setInterval(fetchData, 10000) // Refresh every 10s
        return () => clearInterval(interval)
    }, [sessionId])

    const fetchData = async () => {
        try {
            const res = await fetch(`/api/admin/tournament/session/${sessionId}`)
            if (res.ok) {
                setData(await res.json())
            }
        } catch (e) { console.error(e) }
        setLoading(false)
    }

    const closeSession = async () => {
        if (!confirm("Are you sure you want to manually close this session?")) return
        try {
            const res = await fetch('/api/admin/tournament/session/close', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId })
            })
            if (res.ok) fetchData()
        } catch (e) { console.error(e) }
    }

    if (loading) return <div className="p-10 text-white animate-pulse">Loading secure session data...</div>
    if (!data?.session) return <div className="p-10 text-white">Session not found.</div>

    const { session, alerts, telemetry } = data

    return (
        <div className="space-y-8 max-w-7xl mx-auto p-6 md:p-10 animate-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex items-center justify-between">
                <button onClick={() => router.back()} className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors group">
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back to Dashboard
                </button>
                <button
                    onClick={closeSession}
                    disabled={session.status === 'closed'}
                    className="bg-red-500/10 border border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white transition-all px-6 py-2 rounded-xl text-xs font-bold uppercase tracking-widest disabled:opacity-30"
                >
                    Terminate Session
                </button>
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        {session.userId}
                        <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 uppercase text-[10px] tracking-widest font-bold px-3">Session View</Badge>
                    </h1>
                    <p className="text-zinc-500 font-mono text-xs uppercase">{session.sessionId}</p>
                </div>
                <div className="text-right">
                    <div className="text-zinc-500 text-[10px] font-bold uppercase tracking-widest mb-1">Status</div>
                    <div className={`text-xl font-bold uppercase tracking-tighter ${session.status === 'active' ? 'text-emerald-500' : 'text-zinc-500'}`}>
                        {session.status}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Environment & Meta */}
                <div className="space-y-6">
                    <Card className="bg-black/40 border-zinc-800 p-6 backdrop-blur-xl">
                        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-6 flex items-center gap-2">
                            <Monitor className="w-4 h-4" />
                            Environment Validation
                        </h3>
                        <div className="space-y-4">
                            <div className="flex justify-between items-center py-2 border-b border-zinc-900">
                                <span className="text-zinc-400 text-sm">OS Version</span>
                                <span className="text-white font-medium text-sm">{session.environmentInfo?.osVersion || 'N/A'}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-zinc-900">
                                <span className="text-zinc-400 text-sm">Integrity Check</span>
                                <Badge className={session.environmentInfo?.integrityStatus === 'SECURE' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}>
                                    {session.environmentInfo?.integrityStatus || 'PENDING'}
                                </Badge>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-zinc-900">
                                <span className="text-zinc-400 text-sm">Watchdog Sig</span>
                                <span className="text-zinc-200 text-sm font-bold">{session.environmentInfo?.watchdogIntegrity || 'Unknown'}</span>
                            </div>
                            <div className="flex justify-between items-center py-2">
                                <span className="text-zinc-400 text-sm">Risk Score</span>
                                <div className={`text-lg font-black ${session.riskScore > 5 ? 'text-red-500' : 'text-emerald-500'}`}>
                                    {session.riskScore}
                                </div>
                            </div>
                        </div>
                    </Card>

                    <Card className="bg-black/40 border-zinc-800 p-6 backdrop-blur-xl">
                        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                            <Info className="w-4 h-4" />
                            Session Temporal Data
                        </h3>
                        <div className="space-y-1">
                            <div className="text-[10px] text-zinc-500 uppercase font-bold">Start Time</div>
                            <div className="text-zinc-300 text-sm mb-4">{new Date(session.startTime).toLocaleString()}</div>

                            <div className="text-[10px] text-zinc-500 uppercase font-bold">Last Heartbeat</div>
                            <div className="text-zinc-300 text-sm">{new Date(session.lastHeartbeat).toLocaleString()}</div>
                        </div>
                    </Card>
                </div>

                {/* Right Column: Alerts & Telemetry Feed */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Alerts Section */}
                    <section>
                        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-red-500" />
                            Detected Infractions
                        </h2>
                        {alerts.length === 0 ? (
                            <div className="p-12 border border-dashed border-zinc-800 rounded-3xl text-center">
                                <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-3 opacity-20" />
                                <p className="text-zinc-500 text-sm font-medium italic">No infractions reported for this session.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {alerts.map((alert: any) => (
                                    <div key={alert._id} className="bg-zinc-900/40 border border-zinc-800 p-5 rounded-2xl relative overflow-hidden group">
                                        <div className={`absolute top-0 left-0 bottom-0 w-1 ${alert.severity > 7 ? 'bg-red-500' : 'bg-orange-500'}`} />
                                        <div className="flex justify-between mb-2">
                                            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{alert.category}</span>
                                            <span className="text-[10px] font-mono text-zinc-500">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                                        </div>
                                        <div className="text-zinc-100 font-semibold mb-3">{alert.details}</div>
                                        <div className="flex items-center gap-3">
                                            <Badge variant="outline" className="border-zinc-800 text-zinc-400 font-mono text-[10px]">TARGET_PID: {alert.targetPid}</Badge>
                                            <Badge variant="outline" className="border-zinc-800 text-zinc-400 font-bold text-[10px] uppercase">Process: {alert.targetName || 'N/A'}</Badge>
                                            <div className="ml-auto flex items-center gap-1.5">
                                                <Badge className="bg-red-500/10 text-red-500 border-red-500/20 font-black px-2">SEV {alert.severity}</Badge>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Telemetry Section */}
                    <section>
                        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                            <Activity className="w-5 h-5 text-blue-500" />
                            Activity Stream
                        </h2>
                        <Card className="bg-zinc-950/50 border-zinc-800 overflow-hidden">
                            <Table>
                                <TableHeader className="bg-zinc-900/50">
                                    <TableRow className="border-zinc-800 hover:bg-transparent">
                                        <TableHead className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Timestamp</TableHead>
                                        <TableHead className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Event Type</TableHead>
                                        <TableHead className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Payload Data</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {telemetry.map((t: any) => (
                                        <TableRow key={t._id} className="border-zinc-900/50 hover:bg-zinc-900/20 transition-colors">
                                            <TableCell className="text-zinc-500 font-mono text-[10px]">{new Date(t.timestamp).toLocaleTimeString()}</TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className="text-[10px] uppercase border-zinc-800 text-zinc-300 font-bold tracking-tighter">
                                                    {t.eventType}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-zinc-400 text-xs font-mono truncate max-w-[200px]">
                                                {JSON.stringify(t.payload)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </Card>
                    </section>
                </div>
            </div>
        </div>
    )
}
