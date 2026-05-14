"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useState, useEffect } from "react"
import { LayoutDashboard, Users, Key, LogOut, ChevronRight, Shield } from "lucide-react"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname()
    const [user, setUser] = useState<any>(null)

    useEffect(() => {
        fetch('/api/main/me').then(res => res.json()).then(data => setUser(data.user))
    }, [])

    const navItems = [
        { name: 'Overview', href: '/admin', icon: LayoutDashboard },
        { name: 'Tournament', href: '/admin/tournament', icon: Shield },
    ]

    if (user?.username === 'admin') {
        navItems.push({ name: 'Users', href: '/admin/users', icon: Users })
    }

    return (
        <div className="min-h-screen bg-white flex flex-col font-sans" style={{ fontFamily: 'var(--font-geist-sans), Inter, system-ui, sans-serif' }}>
            {/* Top bar */}
            <header className="h-14 border-b border-zinc-100 bg-white flex items-center px-6 justify-between sticky top-0 z-50">
                <div className="flex items-center gap-6">
                    <a href="/" className="text-black font-semibold text-base tracking-tight hover:opacity-60 transition-opacity">
                        .p9th
                    </a>
                    <div className="flex items-center gap-1 text-zinc-300">
                        <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                    <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Admin</span>
                </div>

                <div className="flex items-center gap-4">
                    <Link href="/dashboard" className="text-xs font-semibold text-zinc-400 hover:text-black transition-colors">
                        Dashboard
                    </Link>
                    <button
                        onClick={async () => {
                            await fetch('/api/main/logout', { method: 'POST' });
                            window.location.href = '/login';
                        }}
                        className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-black transition-colors"
                    >
                        <LogOut className="w-3.5 h-3.5" />
                        Logout
                    </button>
                </div>
            </header>

            <div className="flex flex-1">
                {/* Sidebar */}
                <aside className="w-56 border-r border-zinc-100 p-4 space-y-1 hidden md:block shrink-0">
                    <p className="text-[10px] font-bold text-zinc-300 uppercase tracking-[0.18em] px-3 pb-3">Management</p>
                    {navItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${pathname === item.href
                                ? 'bg-black text-white'
                                : 'text-zinc-500 hover:text-black hover:bg-zinc-50'
                                }`}
                        >
                            <item.icon className="w-4 h-4" />
                            {item.name}
                        </Link>
                    ))}
                </aside>

                <main className="flex-1 overflow-auto p-8 bg-zinc-50/30">
                    {children}
                </main>
            </div>
        </div>
    )
}
