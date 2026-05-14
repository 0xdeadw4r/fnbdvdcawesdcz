"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { InfiniteSlider } from "@/components/ui/infinite-slider"
import { Testimonials } from "@/components/marketing/Testimonials"
import { Pricing } from "@/components/marketing/Pricing"
import { Hero } from "@/components/ui/animated-hero"
import { Hero195 } from "@/components/ui/hero-195"

export function HomeClient({ settings }: { settings?: any }) {
    return (
        <div className="flex flex-col min-h-screen bg-white text-black font-sans selection:bg-black selection:text-white overflow-x-hidden">
            {/* Background Dot Texture */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div
                    className="absolute inset-0"
                    style={{
                        backgroundImage: 'radial-gradient(circle, #d4d4d4 1px, transparent 1px)',
                        backgroundSize: '40px 40px',
                        opacity: 0.5
                    }}
                />
            </div>

            {/* Hero Section */}
            <main className="relative z-10 flex flex-col items-center justify-center min-h-screen lg:min-h-[90vh]">
                <Hero />
            </main>

            {/* Product Showcase Section */}
            <section className="relative z-10 bg-white/80 backdrop-blur-sm border-t border-zinc-100">
                <Hero195 />
            </section>

            {/* Features Section */}
            <section className="relative z-10 bg-white border-t border-zinc-100 py-20 md:py-32 px-6">
                <div className="container mx-auto max-w-6xl">
                    {/* Section Header */}
                    <div className="mb-16 md:mb-20 flex flex-col md:flex-row md:items-end justify-between gap-6 md:gap-10">
                        <div className="max-w-2xl">
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400 mb-3 md:mb-4">Core Functions</p>
                            <h2 className="text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight leading-[1.1]">
                                Everything you need to<br className="hidden sm:block" />
                                <span className="font-black">detect &amp; investigate.</span>
                            </h2>
                        </div>
                        <p className="text-zinc-500 max-w-sm text-sm md:text-base leading-relaxed">
                            .p9th operates at the forensic layer of the OS — going far deeper than signature-based detection.
                        </p>
                    </div>

                    {/* Feature Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-px bg-zinc-100 border border-zinc-100 overflow-hidden rounded-2xl md:rounded-3xl shadow-sm">
                        {[
                            {
                                num: "01",
                                title: "Sentinel AI Behavioral",
                                desc: "Advanced AI-driven behavioral analysis that correlates system events to detect unknown threat patterns without signatures."
                            },
                            {
                                num: "02",
                                title: "Elite Memory Forensics",
                                desc: "Deep VAD analysis, APC hijack detection, and stack walking to surface even the most sophisticated ROP-based memory exploits."
                            },
                            {
                                num: "03",
                                title: "Hardware Integrity Pro",
                                desc: "Full verification of TPM 2.0, Secure Boot, and DMA protection layers to ensure a trusted execution environment."
                            },
                            {
                                num: "04",
                                title: "Hypervisor Detection",
                                desc: "Advanced timing and side-channel analysis to identify hidden virtual machines and blue-pill style hypervisors."
                            },
                            {
                                num: "05",
                                title: "Deep Forensic artifacts",
                                desc: "Automated correlation of USN Journals, ShellBags, Prefetch, and BAM logs to reveal hidden history and forensic cleanups."
                            },
                            {
                                num: "06",
                                title: "Evolutionary Mutation",
                                desc: "Self-evolving mutation-based obfuscation ensures the anti-cheat core remains a moving target, impossible to reverse engineer."
                            },
                        ].map((f) => (
                            <div key={f.num} className="bg-white p-8 md:p-10 flex flex-col gap-4 md:gap-5 group hover:bg-zinc-50 transition-colors">
                                <span className="text-[10px] md:text-xs font-black text-zinc-300 tracking-widest">{f.num}</span>
                                <h3 className="text-lg font-bold text-black">{f.title}</h3>
                                <p className="text-zinc-500 text-sm leading-relaxed flex-1">{f.desc}</p>
                                <div className="h-px w-8 bg-black group-hover:w-16 transition-all duration-300" />
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Technologies Marquee */}
            <section className="relative z-10 py-16 md:py-20 border-y border-zinc-100 bg-white/50 backdrop-blur-sm overflow-hidden">
                <div className="container mx-auto px-6 mb-8 md:mb-10">
                    <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400 text-center">
                        Standards and Technologies we monitor &amp; secure
                    </p>
                </div>
                <InfiniteSlider duration={50} gap={100} reverse>
                    {[
                        "Kernel-Mode Drivers", "TPM 2.0 Integrity", "UEFI Secure Boot",
                        "DMA Protection", "HVCI/VBS", "Hyper-V isolation",
                        "Memory Integrity", "Process Hollowing", "APC Injection",
                        "Thread Hijacking", "IAT Hooking", "EAC/BE Compatibility"
                    ].map((tech) => (
                        <div key={tech} className="flex items-center gap-3 px-6 cursor-default group">
                            <div className="w-1.5 h-1.5 rounded-full bg-zinc-200 group-hover:bg-black transition-colors" />
                            <span className="text-xs md:text-sm font-bold text-zinc-400 group-hover:text-black transition-colors whitespace-nowrap uppercase tracking-widest italic">
                                {tech}
                            </span>
                        </div>
                    ))}
                </InfiniteSlider>
            </section>

            {/* Pricing Section */}
            <div className="px-6">
                <Pricing />
            </div>

            {/* Testimonials Section */}
            <Testimonials />

            {/* Giant Background Word */}
            <div className="relative w-full overflow-hidden flex items-center justify-center py-10 md:py-20 pointer-events-none select-none">
                <span
                    className="font-black leading-none uppercase text-black font-sans opacity-[0.03] md:opacity-100"
                    style={{ fontSize: 'clamp(4rem, 20vw, 26rem)', letterSpacing: '-0.05em' }}
                >
                    .p9th
                </span>
            </div>

            {/* Minimal Footer */}
            <footer className="w-full border-t border-zinc-100 py-16 md:py-20 px-6 bg-white relative z-10">
                <div className="container mx-auto flex flex-col md:flex-row justify-between items-start gap-12 md:gap-10">
                    <div className="flex flex-col gap-3">
                        <span className="text-black font-bold text-xl tracking-tighter">.p9th</span>
                        <p className="text-zinc-400 text-sm max-w-xs leading-relaxed">
                            Securing the forensic layer with Kernel-Level Integrity and AI Behavioral Analysis.
                        </p>
                        <p className="text-zinc-400 text-xs mt-2 md:mt-4">© 2026 .p9th. All rights reserved.</p>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-10 md:gap-16 w-full md:w-auto">
                        {[
                            { title: 'Company', links: [{ label: 'About', href: '/about' }, { label: 'Terms', href: '/terms' }, { label: 'Contact', href: '/contact' }] },
                            { title: 'Product', links: [{ label: 'Docs', href: '/docs' }, { label: 'Pricing', href: '/pricing' }, { label: 'Changelog', href: '/changelog' }] },
                            { title: 'Resources', links: [{ label: 'Blog', href: '/blog' }, { label: 'Community', href: '/community' }, { label: 'Use Cases', href: '/use-cases' }] },
                        ].map((col) => (
                            <div key={col.title} className="flex flex-col gap-4">
                                <span className="font-bold text-[10px] uppercase tracking-[0.2em] text-zinc-400">{col.title}</span>
                                <div className="flex flex-col gap-2">
                                    {col.links.map((l) => (
                                        <Link key={l.label} href={l.href} className="text-zinc-600 hover:text-black text-sm transition-colors">{l.label}</Link>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </footer>
        </div>
    )
}
