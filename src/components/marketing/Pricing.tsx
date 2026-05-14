"use client"
import { PricingSection } from "@/components/ui/interactive-pricing"

export const TIERS = [
    {
        name: "Essential",
        price: "0",
        yearlyPrice: "0",
        description: "For individual security researchers",
        features: [
            "Process Tree Analysis",
            "Network Packet Inspection",
            "Basic Memory Scanning",
            "Community Support",
            "1 Concurrent Session",
        ],
        buttonText: "Start Researching",
        href: "#",
    },
    {
        name: "Forensic Pro",
        price: "15",
        yearlyPrice: "150",
        description: "For active investigators",
        features: [
            "Kernel Callback Monitoring",
            "UEFI/TPM Integrity Checks",
            "DMA Buffer Analysis",
            "Priority Email Support",
            "3 Concurrent Sessions",
        ],
        buttonText: "Secure Project",
        href: "#",
        isPopular: true,
    },
    {
        name: "Enterprise",
        price: "39",
        yearlyPrice: "390",
        description: "For professional firms",
        features: [
            "Custom Behavioral Heuristics",
            "SIEM Export Integration",
            "Hypervisor-level Scanning",
            "Dedicated Account Manager",
            "Unlimited Sessions",
        ],
        buttonText: "Contact Sales",
        href: "#",
    },
    {
        name: "Custom",
        price: "79",
        yearlyPrice: "790",
        description: "For bespoke requirements",
        features: [
            "Full Source Code License",
            "On-premise Deployment",
            "White-label Dashboard",
            "24/7 Phone Support",
            "Custom Feature Dev",
        ],
        buttonText: "Get a Quote",
        href: "#",
    },
]

export function Pricing() {
    return (
        <PricingSection
            plans={TIERS}
            title="Security for every scale"
            description={"Choose the intensity of protection required\nfor your ecosystem."}
        />
    );
}
