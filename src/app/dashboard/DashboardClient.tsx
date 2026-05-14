'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, ChevronRight, Zap } from 'lucide-react';
import Link from 'next/link';
import { DiscordToolsSection } from '@/components/discord/DiscordToolsSection';

export default function DashboardClient({ username }: { username: string }) {
    const router = useRouter();

    const handleLogout = async () => {
        await fetch('/api/main/logout', { method: 'POST' });
        router.push('/login');
    };

    return (
        <div className="min-h-screen bg-white flex flex-col font-sans" style={{ fontFamily: 'var(--font-geist-sans), Inter, system-ui, sans-serif' }}>

            {/* Header */}
            <header className="h-14 border-b border-zinc-100 bg-white flex items-center px-6 justify-between sticky top-0 z-50">
                <div className="flex items-center gap-3">
                    <Link href="/" className="text-black font-semibold text-base tracking-tight hover:opacity-60 transition-opacity">
                        .p9th
                    </Link>
                    <ChevronRight className="w-3.5 h-3.5 text-zinc-300" />
                    <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest">Dashboard</span>
                </div>

                <div className="flex items-center gap-5">
                    <span className="text-sm font-medium text-zinc-500 hidden md:block">{username}</span>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-black transition-colors"
                    >
                        <LogOut className="w-3.5 h-3.5" />
                        Logout
                    </button>
                </div>
            </header>

            <main className="flex-1 flex flex-col max-w-5xl mx-auto w-full px-6 py-12">

                {/* Page title */}
                <div className="mb-10">
                    <h1 className="text-2xl font-semibold text-black tracking-tight">
                        Welcome back, {username}
                    </h1>
                    <p className="text-zinc-400 text-sm mt-1">Manage your high-performance Discord automation suite.</p>
                </div>

                {/* Main content grid */}
                <div className="w-full">
                    <DiscordToolsSection />
                </div>
            </main>
        </div>
    );
}
