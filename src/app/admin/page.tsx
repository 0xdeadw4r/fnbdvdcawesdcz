"use client"
import { useState, useEffect } from "react"
import { Users, Activity, AlertTriangle, TrendingUp, Zap } from "lucide-react"

export default function AdminOverview() {
    const [stats, setStats] = useState<any>(null)

    const [user, setUser] = useState<any>(null)

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await fetch('/api/admin/stats')
                if (res.ok) setStats(await res.json())

                const meRes = await fetch('/api/main/me')
                const meData = await meRes.json()
                setUser(meData.user)
            } catch (e) {
                console.error(e)
            }
        }
        fetchStats()
    }, [])

    const cards = [
        { name: 'Total Users', value: stats?.totalUsers ?? '—', icon: Users, sub: 'registered accounts' },
        { name: 'Automation Runs', value: '1,204', icon: Zap, sub: 'tasks completed' },
        { name: 'Active Guards', value: '42', icon: Activity, sub: 'monitors online' },
        { name: 'Revenue', value: '₹0', icon: TrendingUp, sub: 'simulated' },
    ]

    return (
        <div className="space-y-8 max-w-6xl">
            {/* Page header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-black tracking-tight">Overview</h1>
                    <p className="text-zinc-400 text-sm mt-0.5">.p9th global network statistics</p>
                </div>
                {user?.username === 'admin' && (
                    <div className="flex gap-3">
                        <a href="/admin/users" className="bg-black text-white text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-zinc-800 transition-all">Create User</a>
                    </div>
                )}
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {cards.map((card) => (
                    <div key={card.name} className="bg-white border border-zinc-100 rounded-2xl p-6 hover:shadow-sm transition-shadow">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">{card.name}</span>
                            <card.icon className="w-4 h-4 text-zinc-300" />
                        </div>
                        <div className="text-3xl font-bold text-black">{card.value}</div>
                        <div className="text-xs text-zinc-400 mt-1">{card.sub}</div>
                    </div>
                ))}
            </div>

            {/* Lower grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Admin Security */}
                <div className="bg-white border border-zinc-100 rounded-2xl p-6">
                    <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4">Admin Security</h3>
                    <p className="text-zinc-500 text-sm leading-relaxed mb-6">
                        You are logged in as a Super Admin with full access to database records, user management, and automation logs.
                    </p>
                    <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
                        <div className="text-emerald-700 text-xs font-bold mb-1 uppercase tracking-wider">System Status</div>
                        <div className="text-black text-sm font-medium">All automation nodes operational. Central API healthy.</div>
                    </div>
                </div>
            </div>
        </div>
    )
}
