"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { getFlashSaleStatus } from "@/app/actions/marketing"
import { X } from "lucide-react"

export default function FlashSaleBanner() {
    const [status, setStatus] = useState<{ active: boolean, discountPercent: number, endTime: string | null } | null>(null)
    const [timeLeft, setTimeLeft] = useState("")
    const [isVisible, setIsVisible] = useState(true)

    useEffect(() => {
        const fetchStatus = async () => {
            const data = await getFlashSaleStatus()
            setStatus(data)
        }
        fetchStatus()
    }, [])

    useEffect(() => {
        if (!status?.active || !status.endTime) return

        const timer = setInterval(() => {
            const now = new Date().getTime()
            const end = new Date(status.endTime!).getTime()
            const distance = end - now

            if (distance < 0) {
                clearInterval(timer)
                setStatus({ ...status, active: false })
                return
            }

            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60))
            const seconds = Math.floor((distance % (1000 * 60)) / 1000)

            setTimeLeft(`${hours.toString().padStart(2, '0')}h ${minutes.toString().padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`)
        }, 1000)

        return () => clearInterval(timer)
    }, [status])

    if (!status?.active || !isVisible) return null

    return (
        <div className="bg-zinc-900 border-b border-white/10 text-white py-1.5 px-4 relative overflow-hidden transition-all duration-300">
            <div className="container mx-auto flex flex-col md:flex-row items-center justify-center gap-2 md:gap-6 text-sm font-medium relative z-10">

                <div className="flex items-center gap-2">
                    <span className="bg-yellow-500 text-black text-[10px] font-black px-1.5 py-0.5 rounded uppercase leading-none">SALE</span>
                    <span className="hidden md:inline">
                        Flash Sale Active! Get <span className="text-yellow-400 font-bold">{status.discountPercent}% OFF</span> all products.
                    </span>
                    <span className="md:hidden">
                        <span className="text-yellow-400 font-bold">{status.discountPercent}% OFF</span> everything
                    </span>
                </div>

                <div className="flex items-center gap-4">
                    <div className="font-mono text-xs bg-black/40 px-2 py-1 rounded text-yellow-500/90">
                        {timeLeft || "00:00:00"}
                    </div>

                    <Link href="/shop" className="bg-white text-black hover:bg-gray-100 px-3 py-1 rounded text-xs font-bold transition-colors">
                        SHOP NOW
                    </Link>
                </div>

                <button
                    onClick={() => setIsVisible(false)}
                    className="absolute right-4 md:right-0 top-1/2 -translate-y-1/2 p-1 text-zinc-500 hover:text-white transition-colors"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
        </div>
    )
}
