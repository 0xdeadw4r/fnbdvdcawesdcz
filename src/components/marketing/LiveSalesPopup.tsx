"use client"

import { useState, useEffect } from "react"
import { usePathname } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { ShoppingCart, CheckCircle, X } from "lucide-react"
import { getLiveNotifications } from "@/app/actions/notifications"

export function LiveSalesPopup() {
    const pathname = usePathname()
    const [notifications, setNotifications] = useState<any[]>([])
    const [currentIdx, setCurrentIdx] = useState(0)
    const [isVisible, setIsVisible] = useState(false)

    useEffect(() => {
        const init = async () => {
            const load = await getLiveNotifications()
            setNotifications(load)
            if (load.length > 0) {
                setTimeout(() => setIsVisible(true), 5000)
            }
        }
        init()
    }, [])

    useEffect(() => {
        if (!isVisible || notifications.length === 0) return

        const cycle = setInterval(() => {
            setIsVisible(false)
            setTimeout(() => {
                setCurrentIdx((prev) => (prev + 1) % notifications.length)
                setIsVisible(true)
            }, 1000)
        }, 15000)

        return () => clearInterval(cycle)
    }, [isVisible, notifications])

    const current = notifications[currentIdx]

    if (notifications.length === 0) return null
    if (pathname?.startsWith('/admin') || pathname?.startsWith('/dashboard') || pathname?.startsWith('/auth/user/logs')) return null

    return (
        <AnimatePresence>
            {isVisible && current && (
                <motion.div
                    initial={{ x: -100, opacity: 0, scale: 0.9 }}
                    animate={{ x: 0, opacity: 1, scale: 1 }}
                    exit={{ x: -100, opacity: 0, scale: 0.9 }}
                    className="fixed bottom-6 left-6 z-[100] max-w-[320px] w-full"
                >
                    <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/80 backdrop-blur-xl p-4 shadow-2xl flex items-center gap-4 group">
                        <div className="h-12 w-12 rounded-xl bg-blue-500/10 flex items-center justify-center flex-shrink-0 animate-pulse-slow">
                            {current.type === 'real' ? (
                                <CheckCircle className="h-6 w-6 text-green-500" />
                            ) : (
                                <ShoppingCart className="h-6 w-6 text-blue-500" />
                            )}
                        </div>

                        <div className="flex-1 min-w-0">
                            <p className="text-[13px] leading-tight text-white/90 font-medium line-clamp-2">
                                {current.message}
                            </p>
                            <p className="text-[10px] text-white/40 mt-1 uppercase tracking-tighter font-bold">
                                {current.type === 'real' ? 'Verified Purchase' : 'Recent Sale'} • Just now
                            </p>
                        </div>

                        <button
                            onClick={() => setIsVisible(false)}
                            className="absolute top-2 right-2 text-white/20 hover:text-white/60 transition-colors"
                        >
                            <X className="h-3.5 w-3.5" />
                        </button>

                        {/* Progress Bar */}
                        <motion.div
                            initial={{ width: "100%" }}
                            animate={{ width: "0%" }}
                            transition={{ duration: 7, ease: "linear" }}
                            onAnimationComplete={() => setIsVisible(false)}
                            className="absolute bottom-0 left-0 h-1 bg-blue-500/30"
                        />
                    </div>

                    {/* Glow effect */}
                    <div className="absolute inset-0 -z-10 bg-blue-500/5 blur-2xl rounded-full" />
                </motion.div>
            )}
        </AnimatePresence>
    )
}
