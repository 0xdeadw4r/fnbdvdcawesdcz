"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Facebook, Instagram, Twitter, Linkedin, Youtube, ArrowUpRight } from "lucide-react"
import { Settings } from "@/lib/db"

interface FooterProps {
    settings?: Settings
}

export function Footer({ settings }: FooterProps) {
    const pathname = usePathname()

    // Hide footer on dashboard and admin pages
    if (pathname?.startsWith('/admin') || pathname?.startsWith('/dashboard') || pathname?.startsWith('/auth/user/logs')) {
        return null
    }

    const SocialIcon = ({ platform }: { platform: string }) => {
        switch (platform.toLowerCase()) {
            case 'facebook': return <Facebook className="h-5 w-5" />
            case 'instagram': return <Instagram className="h-5 w-5" />
            case 'twitter': return <Twitter className="h-5 w-5" />
            case 'linkedin': return <Linkedin className="h-5 w-5" />
            case 'youtube': return <Youtube className="h-5 w-5" />
            default: return <Twitter className="h-5 w-5" />
        }
    }

    const currentYear = new Date().getFullYear()

    return (
        <footer className="bg-background text-foreground border-t relative overflow-hidden pt-12 md:pt-16 pb-4">
            <div className="container mx-auto px-4 md:px-6 relative z-10">
                {/* Top Section: Links & Info */}
                <div className="flex flex-col md:flex-row justify-between gap-12 md:gap-8 mb-8 md:mb-12">

                    {/* Column 1: Brand / Description */}
                    <div className="max-w-md space-y-6">
                        <Link href="/" className="text-2xl font-bold tracking-tighter">
                            .p9th CORPS
                        </Link>
                        <p className="text-muted-foreground text-lg leading-relaxed">
                            Pioneering high-performance digital solutions.
                            Built for speed, security, and dominance.
                        </p>
                        <div className="flex gap-4 pt-2">
                            {settings?.footerSocialLinks?.map((link, index) => (
                                link.url && link.url !== '#' && (
                                    <Link
                                        key={index}
                                        href={link.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="p-2 rounded-full border border-border hover:bg-foreground hover:text-background transition-colors duration-300"
                                    >
                                        <SocialIcon platform={link.platform} />
                                    </Link>
                                )
                            ))}
                        </div>
                    </div>

                    {/* Column 2: Navigation Links */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-10 md:gap-16">
                        <div className="flex flex-col gap-4">
                            <h4 className="font-semibold text-foreground">Platform</h4>
                            <div className="flex flex-col gap-3 text-muted-foreground">
                                <Link href="/shop" className="hover:text-primary transition-colors">Store</Link>
                                <Link href="/about" className="hover:text-primary transition-colors">About</Link>
                            </div>
                        </div>

                        <div className="flex flex-col gap-4">
                            <h4 className="font-semibold text-foreground">Support</h4>
                            <div className="flex flex-col gap-3 text-muted-foreground">
                                <Link href="/docs" className="hover:text-primary transition-colors">Docs</Link>
                                <Link href="/contact" className="hover:text-primary transition-colors">Contact</Link>
                                <Link href="/faq" className="hover:text-primary transition-colors">FAQ</Link>
                            </div>
                        </div>

                        <div className="flex flex-col gap-4">
                            <h4 className="font-semibold text-foreground">Legal</h4>
                            <div className="flex flex-col gap-3 text-muted-foreground">
                                <Link href="/legal" className="hover:text-primary transition-colors">Privacy & Terms</Link>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom Section: Massive Text */}
                <div className="border-t border-border/50 pt-8 flex flex-col items-center">
                    <h1 className="text-[13vw] sm:text-[14vw] md:text-[16vw] font-black leading-none tracking-tighter text-foreground select-none pointer-events-none opacity-90 text-center w-full">
                        TEJSCAN
                    </h1>

                    <div className="w-full flex flex-col md:flex-row justify-between items-center text-sm text-muted-foreground mt-4 gap-4">
                        <p>&copy; {currentYear} .p9th. All rights reserved.</p>
                        <div className="flex gap-6 items-center">
                            <span className="font-mono text-xs opacity-50">dev:0xdeadw4r</span>
                            <button
                                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                                className="flex items-center gap-1 hover:text-primary transition-colors cursor-pointer"
                            >
                                Back to Top <ArrowUpRight className="h-3 w-3" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    )
}

