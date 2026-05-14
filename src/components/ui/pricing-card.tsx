"use client"

import * as React from "react"
import { BadgeCheck, ArrowRight } from "lucide-react"
import NumberFlow from "@number-flow/react"

import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export interface PricingTier {
    name: string
    price: Record<string, number | string>
    description: string
    features: string[]
    cta: string
    highlighted?: boolean
    popular?: boolean
}

interface PricingCardProps {
    tier: PricingTier
    paymentFrequency: string
}

export function PricingCard({ tier, paymentFrequency }: PricingCardProps) {
    const price = tier.price[paymentFrequency]
    const isHighlighted = tier.highlighted
    const isPopular = tier.popular

    return (
        <Card
            className={cn(
                "relative flex flex-col gap-8 overflow-hidden p-6 transition-all duration-300 hover:shadow-2xl hover:shadow-primary/5",
                isHighlighted
                    ? "bg-black text-white"
                    : "bg-white text-black border-zinc-100",
                isPopular && "ring-2 ring-black"
            )}
        >
            {isHighlighted && <HighlightedBackground />}
            {isPopular && <PopularBackground />}

            <h2 className="flex items-center gap-3 text-xl font-bold capitalize tracking-tight relative z-10">
                {tier.name}
                {isPopular && (
                    <Badge variant="secondary" className="mt-1 z-10 font-black text-[10px] uppercase tracking-widest bg-zinc-100 text-black border-none">
                        🔥 Most Popular
                    </Badge>
                )}
            </h2>

            <div className="relative h-12 z-10">
                {typeof price === "number" ? (
                    <>
                        <NumberFlow
                            format={{
                                style: "currency",
                                currency: "USD",
                                trailingZeroDisplay: "stripIfInteger",
                            }}
                            value={price}
                            className="text-4xl font-black italic tracking-tighter"
                        />
                        <p className={cn(
                            "text-[10px] uppercase font-black tracking-widest mt-1",
                            isHighlighted ? "text-zinc-400" : "text-zinc-500"
                        )}>
                            Per month/user
                        </p>
                    </>
                ) : (
                    <h1 className="text-4xl font-black italic tracking-tighter">{price}</h1>
                )}
            </div>

            <div className="flex-1 space-y-4 relative z-10">
                <h3 className={cn(
                    "text-xs font-bold uppercase tracking-widest",
                    isHighlighted ? "text-zinc-400" : "text-zinc-500"
                )}>{tier.description}</h3>
                <ul className="space-y-3">
                    {tier.features.map((feature, index) => (
                        <li
                            key={index}
                            className={cn(
                                "flex items-center gap-3 text-sm font-medium",
                                isHighlighted ? "text-zinc-300" : "text-zinc-600"
                            )}
                        >
                            <BadgeCheck className={cn(
                                "h-4 w-4 shrink-0",
                                isHighlighted ? "text-white" : "text-black"
                            )} />
                            {feature}
                        </li>
                    ))}
                </ul>
            </div>

            <Button
                variant={isHighlighted ? "secondary" : "default"}
                className={cn(
                    "w-full rounded-full font-black uppercase tracking-widest text-xs h-12 transition-all active:scale-95",
                    isHighlighted ? "bg-white text-black hover:bg-zinc-200" : "bg-black text-white hover:bg-zinc-900"
                )}
            >
                {tier.cta}
                <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
        </Card>
    )
}

const HighlightedBackground = () => (
    <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff0a_1px,transparent_1px),linear-gradient(to_bottom,#ffffff0a_1px,transparent_1px)] bg-[size:45px_45px] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_0%,#fff_70%,transparent_110%)] opacity-20" />
)

const PopularBackground = () => (
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(0,0,0,0.05),rgba(255,255,255,0))]" />
)
