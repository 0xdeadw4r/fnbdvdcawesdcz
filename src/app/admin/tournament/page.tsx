"use client"
import { useState, useEffect } from "react"
import { Shield, AlertCircle, Activity, Users, Clock, ExternalLink } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { BorderBeam } from "@/components/ui/border-beam"
import { io } from "socket.io-client"
import { useToast } from "@/components/ui/use-toast"

export default function TournamentDashboard() {
    const [sessions, setSessions] = useState<any[]>([])
    const [alerts, setAlerts] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const { toast } = useToast()

    useEffect(() => {
        const socket = io()

        socket.on('tournament_alert', (newAlert) => {
            setAlerts(prev => [newAlert, ...prev].slice(0, 50))
            toast({
                title: "CRITICAL DETECTION",
                description: `${newAlert.category} detected: ${newAlert.targetName || 'Unknown'}`,
                variant: "destructive"
            })
            // Refresh sessions to update risk scores
            fetchSessions()
        })

        fetchSessions()
        fetchAlerts()

        return () => {
            socket.disconnect()
        }
    }, [])

    const fetchSessions = async () => {
        try {
            const res = await fetch('/api/admin/tournament/sessions')
            if (res.ok) {
                const data = await res.json()
                setSessions(data.sessions)
            }
        } catch (e) { console.error(e) }
        setLoading(false)
    }

    const fetchAlerts = async () => {
        try {
            const res = await fetch('/api/admin/tournament/alerts/recent')
            if (res.ok) {
                const data = await res.json()
                setAlerts(data.alerts)
            }
        } catch (e) { console.error(e) }
    }

    const getRiskColor = (score: number) => {
        if (score === 0) return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20"
        if (score < 5) return "text-orange-500 bg-orange-500/10 border-orange-500/20"
        return "text-red-500 bg-red-500/10 border-red-500/20"
    }

    return (
        <div className="space-y-8 max-w-7xl mx-auto p-6 md:p-10 animate-in fade-in duration-700">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-bold tracking-tight text-white mb-2">Tournament Watchdog</h1>
                    <p className="text-zinc-400">Real-time anti-cheat surveillance and session management.</p>
                </div>
                <div className="flex gap-2">
                    <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1.5 flex items-center gap-2">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                        <span className="text-emerald-500 text-xs font-bold uppercase tracking-widest">System Live</span>
                    </div>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="relative overflow-hidden bg-black/40 border-zinc-800 p-6 backdrop-blur-xl">
                    <BorderBeam size={100} duration={10} delay={0} colorFrom="#10b981" colorTo="#3b82f6" />
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-blue-500/10 rounded-2xl">
                            <Activity className="w-6 h-6 text-blue-500" />
                        </div>
                        <div>
                            <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest leading-none mb-1">Active Matches</p>
                            <h3 className="text-2xl font-bold text-white">{sessions.filter(s => s.status === 'active').length}</h3>
                        </div>
                    </div>
                    <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 w-2/3" />
                    </div>
                </Card>

                <Card className="bg-black/40 border-zinc-800 p-6 backdrop-blur-xl">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-red-500/10 rounded-2xl">
                            <AlertCircle className="w-6 h-6 text-red-500" />
                        </div>
                        <div>
                            <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest leading-none mb-1">Live Alerts</p>
                            <h3 className="text-2xl font-bold text-white">{alerts.length}</h3>
                        </div>
                    </div>
                    <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                        <div className="h-full bg-red-500 w-1/4" />
                    </div>
                </Card>

                <Card className="bg-black/40 border-zinc-800 p-6 backdrop-blur-xl">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="p-3 bg-zinc-500/10 rounded-2xl">
                            <Clock className="w-6 h-6 text-zinc-400" />
                        </div>
                        <div>
                            <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest leading-none mb-1">Avg Match Time</p>
                            <h3 className="text-2xl font-bold text-white">42m</h3>
                        </div>
                    </div>
                    <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                        <div className="h-full bg-zinc-500 w-1/2" />
                    </div>
                </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Active Sessions Table */}
                <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between px-2">
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <Users className="w-5 h-5 text-zinc-400" />
                            Live Sessions
                        </h2>
                    </div>
                    <Card className="bg-zinc-950/50 border-zinc-800 overflow-hidden">
                        <Table>
                            <TableHeader className="bg-zinc-900/50">
                                <TableRow className="hover:bg-transparent border-zinc-800">
                                    <TableHead className="text-zinc-400 font-bold text-xs uppercase tracking-widest">Player / Session</TableHead>
                                    <TableHead className="text-zinc-400 font-bold text-xs uppercase tracking-widest">Status</TableHead>
                                    <TableHead className="text-zinc-400 font-bold text-xs uppercase tracking-widest">Risk Score</TableHead>
                                    <TableHead className="text-zinc-400 font-bold text-xs uppercase tracking-widest">Last Activity</TableHead>
                                    <TableHead className="text-right"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {sessions.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-20 text-zinc-500 font-medium italic">No active sessions found.</TableCell>
                                    </TableRow>
                                ) : (
                                    sessions.map((session) => (
                                        <TableRow key={session.sessionId} className="border-zinc-900 hover:bg-zinc-900/40 transition-colors group">
                                            <TableCell>
                                                <div className="font-bold text-zinc-100">{session.userId}</div>
                                                <div className="text-[10px] font-mono text-zinc-500 uppercase">{session.sessionId}</div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-tighter ${session.status === 'active' ? 'text-emerald-400 border-emerald-400/20 bg-emerald-400/10' : 'text-zinc-500 border-zinc-500/20'}`}>
                                                    {session.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className={`inline-flex items-center justify-center w-10 h-10 rounded-xl border font-bold text-sm ${getRiskColor(session.riskScore)}`}>
                                                    {session.riskScore}
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-zinc-400 text-sm">
                                                {new Date(session.lastHeartbeat).toLocaleTimeString()}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <a href={`/admin/tournament/${session.sessionId}`} className="opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-zinc-800 rounded-lg inline-block">
                                                    <ExternalLink className="w-4 h-4 text-blue-400" />
                                                </a>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </Card>
                </div>

                {/* Alert Feed */}
                <div className="space-y-4">
                    <h2 className="text-xl font-bold text-white flex items-center gap-2 px-2">
                        <Shield className="w-5 h-5 text-red-500" />
                        Security Feed
                    </h2>
                    <div className="space-y-3 max-h-[600px] overflow-hidden relative">
                        {/* Gradient overlay for scrolling effect */}
                        <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-black to-transparent z-10 pointer-events-none" />

                        {alerts.length === 0 ? (
                            <div className="p-8 border border-dashed border-zinc-800 rounded-2xl text-center text-zinc-500 text-sm">
                                No recent security alerts.
                            </div>
                        ) : (
                            alerts.map((alert, i) => (
                                <Card key={alert._id || i} className="bg-zinc-950/80 border-zinc-800 p-4 relative overflow-hidden group hover:border-red-500/30 transition-colors">
                                    <div className={`absolute top-0 left-0 bottom-0 w-1 ${alert.severity > 7 ? 'bg-red-500' : 'bg-orange-500'}`} />
                                    <div className="flex justify-between items-start mb-2">
                                        <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">{alert.category}</span>
                                        <span className="text-[10px] font-mono text-zinc-500">{new Date(alert.timestamp).toLocaleTimeString()}</span>
                                    </div>
                                    <div className="font-bold text-sm text-zinc-100 mb-1 leading-tight">{alert.details}</div>
                                    <div className="flex items-center gap-2 mt-3">
                                        <Badge variant="outline" className="text-[10px] font-mono border-zinc-800 text-zinc-400">PID: {alert.targetPid}</Badge>
                                        <Badge variant="outline" className="text-[10px] font-semibold border-red-500/20 text-red-400 bg-red-400/5">SEV: {alert.severity}</Badge>
                                    </div>
                                </Card>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
