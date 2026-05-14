"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Loader2, ArrowLeft, Check } from "lucide-react"

export default function RegisterPage() {
    const router = useRouter()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState("")
    const [password, setPassword] = useState("")
    const [step, setStep] = useState<1 | 2>(1)

    const pwChecks = [
        { label: "8+ characters", ok: password.length >= 8 },
        { label: "Uppercase letter", ok: /[A-Z]/.test(password) },
        { label: "Lowercase letter", ok: /[a-z]/.test(password) },
        { label: "Number", ok: /[0-9]/.test(password) },
    ]

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setIsLoading(true)
        setError("")

        const formData = new FormData(e.currentTarget)
        const name = formData.get("name") as string
        const email = formData.get("email") as string
        const pw = formData.get("password") as string
        const username = email.split("@")[0] + "_" + Date.now().toString(36)

        try {
            const response = await fetch("/api/main/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    username,
                    password: pw,
                    email,
                    fullName: name,
                    isCustomer: true,
                    referralCode: formData.get("referralCode") as string
                })
            })
            const result = await response.json()
            if (response.ok) {
                router.push("/login?registered=true")
            } else {
                setError(result.error || "Registration failed")
            }
        } catch {
            setError("Something went wrong. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 bg-white overflow-y-auto"
            style={{ fontFamily: 'var(--font-geist-sans), Inter, system-ui, sans-serif' }}
        >
            {/* Top bar */}
            <div className="flex items-center justify-between px-8 py-5 border-b border-zinc-100">
                <Link href="/" className="text-black font-semibold text-lg tracking-tight hover:opacity-60 transition-opacity">
                    .p9th
                </Link>
                <Link
                    href="/login"
                    className="flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-black transition-colors"
                >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Sign in instead
                </Link>
            </div>

            {/* Main content */}
            <div className="flex min-h-[calc(100vh-65px)]">

                {/* Left — form */}
                <div className="flex-1 flex flex-col items-center justify-center px-6 py-16">
                    <div className="w-full max-w-[380px]">

                        {/* Step indicator */}
                        <div className="flex items-center gap-2 mb-8">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${step === 1 ? 'bg-black text-white' : 'bg-emerald-500 text-white'}`}>
                                {step > 1 ? <Check className="w-3.5 h-3.5" /> : '1'}
                            </div>
                            <div className="h-px w-6 bg-zinc-200" />
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${step === 2 ? 'bg-black text-white' : 'bg-zinc-100 text-zinc-400'}`}>
                                2
                            </div>
                        </div>

                        <div className="mb-8">
                            <h1 className="text-[1.75rem] font-semibold text-black tracking-tight leading-tight mb-1.5">
                                Create your account
                            </h1>
                            <p className="text-zinc-400 text-sm">
                                {step === 1 ? "Tell us about yourself" : "Secure your account"}
                            </p>
                        </div>

                        {error && (
                            <div className="mb-5 px-4 py-3 bg-red-50 border border-red-100 rounded-xl text-sm text-red-600">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Step 1 fields */}
                            <div>
                                <label htmlFor="name" className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-1.5">
                                    Full Name
                                </label>
                                <input
                                    id="name"
                                    name="name"
                                    type="text"
                                    required
                                    placeholder="John Doe"
                                    className="w-full h-11 px-4 rounded-xl border border-zinc-200 bg-white text-black text-sm placeholder:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                />
                            </div>

                            <div>
                                <label htmlFor="email" className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-1.5">
                                    Email Address
                                </label>
                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    required
                                    placeholder="john@example.com"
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
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full h-11 px-4 rounded-xl border border-zinc-200 bg-white text-black text-sm placeholder:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                />
                                {/* Password strength indicators */}
                                {password && (
                                    <div className="mt-3 grid grid-cols-2 gap-1.5">
                                        {pwChecks.map(({ label, ok }) => (
                                            <div key={label} className={`flex items-center gap-1.5 text-xs font-medium ${ok ? 'text-emerald-600' : 'text-zinc-400'}`}>
                                                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${ok ? 'bg-emerald-500' : 'bg-zinc-100'}`}>
                                                    {ok && <Check className="w-2.5 h-2.5 text-white" />}
                                                </div>
                                                {label}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div>
                                <label htmlFor="referralCode" className="block text-xs font-semibold text-zinc-400 uppercase tracking-widest mb-1.5">
                                    Referral Code <span className="normal-case text-zinc-300">(optional)</span>
                                </label>
                                <input
                                    id="referralCode"
                                    name="referralCode"
                                    type="text"
                                    placeholder="e.g. REF123"
                                    className="w-full h-11 px-4 rounded-xl border border-zinc-200 bg-white text-black text-sm placeholder:text-zinc-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent transition-all"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full h-11 bg-black hover:bg-zinc-800 text-white font-semibold rounded-xl text-sm tracking-wide transition-all active:scale-[0.98] disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
                            >
                                {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
                                {isLoading ? "Creating account…" : "Create account"}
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
                            Sign up with Google
                        </button>

                        <p className="mt-6 text-center text-xs text-zinc-400">
                            By creating an account you agree to our{" "}
                            <Link href="/terms" className="text-black font-medium hover:opacity-60 transition-opacity">Terms & Privacy</Link>
                        </p>
                    </div>
                </div>

                {/* Right — decorative panel (lg+) */}
                <div className="hidden lg:flex flex-col justify-center items-center bg-zinc-50 border-l border-zinc-100 p-16 relative overflow-hidden" style={{ width: '42%' }}>
                    {/* Decorative grid */}
                    <div
                        className="absolute inset-0 opacity-40"
                        style={{
                            backgroundImage: 'linear-gradient(rgba(0,0,0,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.06) 1px, transparent 1px)',
                            backgroundSize: '32px 32px'
                        }}
                    />

                    <div className="relative z-10 max-w-sm text-center space-y-8">
                        <div className="w-14 h-14 bg-black rounded-2xl flex items-center justify-center mx-auto shadow-xl shadow-black/10">
                            <span className="text-white font-black text-lg">TS</span>
                        </div>

                        <div>
                            <h2 className="text-2xl font-semibold text-black mb-3 leading-snug">
                                Join thousands of organizers running fair competitions
                            </h2>
                            <p className="text-zinc-500 text-sm leading-relaxed">
                                .p9th gives you forensic-level confidence in your player integrity — from kernel cache to USN Journal.
                            </p>
                        </div>

                        {/* Feature list */}
                        <div className="text-left space-y-3">
                            {[
                                "2 free scans to start",
                                "Instant forensic reports",
                                "Session identity tracing",
                                "No contracts, cancel anytime",
                            ].map((feat) => (
                                <div key={feat} className="flex items-center gap-3">
                                    <div className="w-5 h-5 rounded-full bg-black flex items-center justify-center shrink-0">
                                        <Check className="w-3 h-3 text-white" />
                                    </div>
                                    <span className="text-sm font-medium text-zinc-700">{feat}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
