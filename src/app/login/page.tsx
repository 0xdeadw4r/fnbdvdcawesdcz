"use client"

import { Suspense, useState } from "react"
import { useSearchParams } from "next/navigation"
import Link from "next/link"
import { Loader2, ArrowLeft } from "lucide-react"

function LoginContent() {
    const searchParams = useSearchParams()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")
    const [show2FA, setShow2FA] = useState(false)

    const registered = searchParams.get("registered")

    const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setIsLoading(true)
        setError("")

        const formData = new FormData(e.currentTarget)
        const username = formData.get("username") as string
        const password = formData.get("password") as string
        const token = formData.get("2faToken") as string

        try {
            const response = await fetch("/api/main/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password, token })
            })
            const data = await response.json()
            if (response.ok) {
                if (data.requires2FA) {
                    setShow2FA(true)
                } else if (data.success) {
                    window.location.href = data.redirect || "/"
                }
            } else {
                setError(data.error || "Invalid username or password")
            }
        } catch {
            setError("Something went wrong. Please check your connection.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        /* Fixed overlay — completely escapes the root layout's main wrapper */
        <div className="fixed inset-0 z-50 flex font-sans" style={{ fontFamily: 'var(--font-geist-sans), Inter, system-ui, sans-serif' }}>

            {/* ── Left branding panel ── */}
            <div className="hidden lg:flex flex-col bg-black text-white p-14 relative overflow-hidden" style={{ width: '45%' }}>
                {/* Huge watermark */}
                <span
                    className="absolute -bottom-8 -left-4 font-black text-white/[0.04] leading-none select-none pointer-events-none uppercase"
                    style={{ fontSize: '14vw', letterSpacing: '-0.04em' }}
                >
                    .p9th
                </span>

                {/* Logo — links home */}
                <div className="relative z-10">
                    <Link href="/" className="text-white font-semibold text-lg tracking-tight hover:opacity-70 transition-opacity">
                        .p9th
                    </Link>
                </div>

                {/* Main content — vertically centered in remaining space */}
                <div className="relative z-10 flex-1 flex flex-col justify-center gap-10">
                    <p className="text-[2rem] font-light text-white leading-[1.2] max-w-xs">
                        Forensic-grade anticheat for{" "}
                        <span className="font-semibold">competitive integrity.</span>
                    </p>
                    <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center">
                            <span className="text-white text-[10px] font-black">TS</span>
                        </div>
                        <p className="text-white/60 text-sm font-medium">Trusted by tournament organizers</p>
                    </div>

                    {/* Stats */}
                    <div className="flex gap-10">
                        {[["10K+", "Scans run"], ["99.9%", "Uptime"], ["<1s", "Detection"]].map(([val, label]) => (
                            <div key={label}>
                                <p className="text-white font-black text-xl">{val}</p>
                                <p className="text-white/40 text-xs mt-0.5 font-medium">{label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>


            {/* ── Right form panel ── */}
            <div className="flex-1 bg-white flex flex-col items-center justify-center px-6 overflow-y-auto">
                {/* Back to home */}
                <div className="absolute top-6 right-6">
                    <Link
                        href="/"
                        className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-black transition-colors"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Back to home
                    </Link>
                </div>

                {/* Mobile logo */}
                <div className="lg:hidden mb-10">
                    <Link href="/" className="text-black font-semibold text-xl tracking-tight">.p9th</Link>
                </div>

                <div className="w-full max-w-[360px]">
                    {/* Heading */}
                    <div className="mb-8">
                        <h1 className="text-[1.75rem] font-semibold text-black tracking-tight leading-tight mb-1.5">
                            Sign in
                        </h1>
                        <p className="text-zinc-400 text-sm">Enter your credentials to continue</p>
                    </div>

                    {/* Alerts */}
                    {registered && (
                        <div className="mb-5 px-4 py-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-700 font-medium">
                            Account created — you can now sign in.
                        </div>
                    )}
                    {error && (
                        <div className="mb-5 px-4 py-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleFormSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="username" className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-1.5">
                                Username or Email
                            </label>
                            <input
                                id="username"
                                name="username"
                                type="text"
                                required
                                autoComplete="username"
                                placeholder="johndoe"
                                className="w-full h-11 px-4 rounded-xl border border-zinc-200 bg-white text-black text-sm placeholder:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                            />
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-1.5">
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                autoComplete="current-password"
                                placeholder="••••••••"
                                className="w-full h-11 px-4 rounded-xl border border-zinc-200 bg-white text-black text-sm placeholder:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                            />
                        </div>

                        {show2FA && (
                            <div>
                                <label htmlFor="2faToken" className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-1.5">
                                    2FA Code
                                </label>
                                <input
                                    id="2faToken"
                                    name="2faToken"
                                    type="text"
                                    required
                                    placeholder="000000"
                                    maxLength={6}
                                    className="w-full h-11 px-4 rounded-xl border border-zinc-200 bg-white text-black text-center text-xl font-black tracking-[0.5em] placeholder:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                />
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full h-11 bg-black hover:bg-zinc-800 text-white font-semibold rounded-xl text-sm tracking-wide transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 mt-1"
                        >
                            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                            {isLoading ? "Signing in…" : "Sign in"}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-3 my-5">
                        <div className="flex-1 h-px bg-zinc-100" />
                        <span className="text-zinc-300 text-xs font-medium uppercase tracking-widest">or</span>
                        <div className="flex-1 h-px bg-zinc-100" />
                    </div>

                    {/* Google */}
                    <button
                        type="button"
                        onClick={() => window.location.href = "/auth/google"}
                        className="w-full h-11 border border-zinc-200 bg-white hover:bg-zinc-50 text-black font-medium rounded-xl text-sm transition-all active:scale-[0.98] flex items-center justify-center gap-2.5"
                    >
                        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                        </svg>
                        Continue with Google
                    </button>

                    {/* Sign-up link */}
                    <p className="mt-7 text-center text-sm text-zinc-400">
                        No account?{" "}
                        <Link href="/register" className="text-black font-semibold hover:opacity-60 transition-opacity">
                            Create one
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    )
}

export default function LoginPage() {
    return (
        <Suspense fallback={
            <div className="fixed inset-0 bg-white flex items-center justify-center">
                <Loader2 className="h-5 w-5 animate-spin text-zinc-300" />
            </div>
        }>
            <LoginContent />
        </Suspense>
    )
}
