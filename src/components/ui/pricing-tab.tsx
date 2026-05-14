"use client"

import * as React from "react"
import { motion } from "framer-motion"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

interface TabProps {
    text: string
    selected: boolean
    setSelected: (text: string) => void
    discount?: boolean
}

export function Tab({
    text,
    selected,
    setSelected,
    discount = false,
}: TabProps) {
    return (
        <button
            onClick={() => setSelected(text)}
            className={cn(
                "relative w-fit px-6 py-2 text-xs font-black uppercase tracking-widest transition-colors outline-none",
                selected ? "text-black" : "text-zinc-400 hover:text-zinc-600",
                discount && "flex items-center justify-center gap-2.5"
            )}
        >
            <span className="relative z-10">{text}</span>
            {selected && (
                <motion.span
                    layoutId="pricing-tab"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    className="absolute inset-0 z-0 rounded-full bg-white shadow-sm border border-zinc-100"
                />
            )}
            {discount && (
                <Badge
                    variant="secondary"
                    className={cn(
                        "relative z-10 whitespace-nowrap shadow-none border-none font-black text-[8px] uppercase tracking-tighter px-2",
                        selected ? "bg-zinc-100 text-black" : "bg-zinc-50 text-zinc-400"
                    )}
                >
                    Save 35%
                </Badge>
            )}
        </button>
    )
}
