"use client"

import * as React from "react"
import { PricingCard, type PricingTier } from "@/components/ui/pricing-card"
import { Tab } from "@/components/ui/pricing-tab"
import { motion } from "framer-motion"

interface PricingSectionProps {
    title: string
    subtitle: string
    tiers: PricingTier[]
    frequencies: string[]
}

export function PricingSection({
    title,
    subtitle,
    tiers,
    frequencies,
}: PricingSectionProps) {
    const [selectedFrequency, setSelectedFrequency] = React.useState(frequencies[0])

    return (
        <section className="flex flex-col items-center gap-16 py-20">
            <div className="space-y-8 text-center flex flex-col items-center">
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="space-y-4"
                >
                    <h2 className="text-4xl md:text-6xl font-black tracking-tighter leading-tight uppercase italic">{title}</h2>
                    <p className="text-zinc-500 max-w-xl mx-auto font-medium">{subtitle}</p>
                </motion.div>

                <div className="mx-auto flex w-fit rounded-full bg-zinc-50 border border-zinc-100 p-1 mb-8">
                    {frequencies.map((freq) => (
                        <Tab
                            key={freq}
                            text={freq}
                            selected={selectedFrequency === freq}
                            setSelected={setSelectedFrequency}
                            discount={freq === "yearly"}
                        />
                    ))}
                </div>
            </div>

            <div className="grid w-full max-w-7xl gap-8 sm:grid-cols-2 lg:grid-cols-4 px-6">
                {tiers.map((tier, index) => (
                    <motion.div
                        key={tier.name}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 }}
                    >
                        <PricingCard
                            tier={tier}
                            paymentFrequency={selectedFrequency}
                        />
                    </motion.div>
                ))}
            </div>
        </section>
    )
}
