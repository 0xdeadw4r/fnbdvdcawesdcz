"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Menu, X } from "lucide-react"

export function Header({ initialRole }: { initialRole?: string | null }) {
    const pathname = usePathname()
    const router = useRouter()
    const [scrolled, setScrolled] = useState(false)
    const [userRole, setUserRole] = useState<string | null>(initialRole || null)
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

    useEffect(() => {
        if (initialRole) setUserRole(initialRole)
    }, [initialRole])

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const res = await fetch('/api/main/me')
                const data = await res.json()
                if (data.isLoggedIn) {
                    const isAdmin = data.user.isAdmin || data.user.isSuperAdmin || data.user.isOwner
                    setUserRole(isAdmin ? 'admin' : 'user')
                } else {
                    setUserRole(null)
                }
            } catch (e) {
                console.error("Auth check failed:", e)
            }
        }

        checkAuth()
    }, [])

    useEffect(() => {
        const handleScroll = () => {
            const isScrolled = window.scrollY > 10
            setScrolled(isScrolled)
        }

        window.addEventListener("scroll", handleScroll, { passive: true })
        handleScroll()

        return () => window.removeEventListener("scroll", handleScroll)
    }, [])

    // Close mobile menu on route change
    useEffect(() => {
        setIsMobileMenuOpen(false)
    }, [pathname])

    // Lock scroll when mobile menu is open
    useEffect(() => {
        if (isMobileMenuOpen) {
            document.body.style.overflow = 'hidden'
        } else {
            document.body.style.overflow = 'unset'
        }
    }, [isMobileMenuOpen])

    const hiddenPaths = ['/login', '/register']
    if (hiddenPaths.includes(pathname)) return null
    if (pathname?.startsWith("/admin") || pathname?.startsWith("/dashboard") || pathname?.startsWith("/auth/user/logs")) {
        return null
    }

    const handlePanelRedirect = () => {
        if (!userRole) {
            router.push('/login')
        } else if (userRole === 'admin') {
            router.push('/admin')
        } else {
            router.push('/dashboard')
        }
    }

    const navLinks: { label: string; href: string }[] = [
        { label: 'Timeline', href: '/timeline' },
        { label: 'Product', href: '/product' },
        { label: 'Use Cases', href: '/use-cases' },
        { label: 'Blog', href: '/blog' },
        { label: 'Resources', href: '/resources' },
    ]

    return (
        <header className={`fixed top-0 z-50 w-full transition-all duration-300 ${scrolled ? 'bg-white/90 backdrop-blur-md py-3 shadow-sm' : 'bg-transparent py-5'}`}>
            <div className="container mx-auto px-6 flex items-center justify-between">
                {/* Left Section: Logo */}
                <div className="flex items-center gap-8">
                    <Link href="/" className="flex items-center group">
                        <span className="text-black font-bold text-lg tracking-tight">.p9th</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden lg:flex items-center gap-6">
                        {navLinks.map((item) => (
                            <Link key={item.label} href={item.href} className="text-[14px] font-medium text-zinc-600 hover:text-black transition-colors">
                                {item.label}
                            </Link>
                        ))}
                    </nav>
                </div>

                {/* Right Section: Actions */}
                <div className="flex items-center gap-4">
                    <button
                        onClick={handlePanelRedirect}
                        className="hidden md:block bg-black text-white text-xs font-bold px-6 py-2.5 rounded-full hover:bg-zinc-800 transition-all active:scale-95"
                    >
                        Panel Access
                    </button>

                    {/* Mobile Menu Toggle */}
                    <button
                        className="lg:hidden p-2 text-zinc-600 hover:text-black transition-colors"
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>
            </div>

            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="fixed inset-0 top-[70px] z-40 lg:hidden bg-white px-6 py-8 flex flex-col gap-8"
                    >
                        <nav className="flex flex-col gap-6">
                            {navLinks.map((item) => (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className="text-2xl font-bold text-zinc-800 hover:text-black transition-colors"
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </nav>

                        <div className="mt-auto pb-10 flex flex-col gap-4">
                            <button
                                onClick={handlePanelRedirect}
                                className="w-full bg-black text-white text-sm font-bold py-4 rounded-2xl hover:bg-zinc-800 transition-all active:scale-[0.98]"
                            >
                                Panel Access
                            </button>
                            <p className="text-center text-zinc-400 text-xs font-medium">
                                Secured by .p9th Elite Forensic Engine
                            </p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    )
}
