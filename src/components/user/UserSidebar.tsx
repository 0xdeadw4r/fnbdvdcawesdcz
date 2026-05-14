"use client"

import Link from "next/link"
import { cn } from "@/lib/utils"
import {
    LayoutDashboard,
    Key,
    Download,
    PlayCircle,
    LogOut,
    CheckCircle,
    Zap,
    ArrowLeft
} from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

interface UserSidebarProps {
    user: any;
    activeTab: string;
    setActiveTab: (tab: string) => void;
    onLogout: () => void;
}

export function UserSidebar({ user, activeTab, setActiveTab, onLogout }: UserSidebarProps) {
    const navItems = [
        { id: "dashboard", icon: LayoutDashboard, label: "Dashboard" },
        { id: "discord", icon: Zap, label: "Discord Tools" },
    ]

    return (
        <div className="flex h-screen w-64 flex-col border-r border-border bg-background text-foreground shadow-sm sticky top-0">

            {/* Navigation Section */}
            <div className="flex-1 overflow-auto py-6 px-4">
                <div className="mb-4 px-2">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">Dashboard</p>
                </div>
                <nav className="grid items-start gap-1">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={cn(
                                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all duration-200 group",
                                activeTab === item.id
                                    ? "bg-primary text-primary-foreground shadow-sm font-medium"
                                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                            )}
                        >
                            <item.icon className={cn(
                                "h-4 w-4 transition-colors",
                                activeTab === item.id ? "text-white" : "text-zinc-400 group-hover:text-zinc-900"
                            )} />
                            <span>{item.label}</span>
                        </button>
                    ))}
                </nav>
            </div>

            {/* Footer Section */}
            <div className="border-t border-zinc-100 dark:border-zinc-800 p-6 space-y-2">
                <Link
                    href="/"
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-zinc-500 transition-all hover:text-zinc-900 hover:bg-zinc-100/80 group"
                >
                    <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                    Back to Store
                </Link>
                <button
                    onClick={onLogout}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-red-500 transition-all hover:bg-red-50 hover:text-red-600 group"
                >
                    <LogOut className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    Log out
                </button>
            </div>
        </div>
    )
}
