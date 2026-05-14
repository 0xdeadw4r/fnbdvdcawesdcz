import Link from "next/link"
import { Shield, Gamepad2, Building2, Users, ChevronRight } from "lucide-react"

export const metadata = {
    title: "Use Cases | .p9th",
    description: "See how .p9th protects competitive gaming ecosystems.",
}

const cases = [
    {
        icon: Gamepad2,
        tag: "Competitive Gaming",
        title: "Fair play enforcement at scale",
        description: "Deploy .p9th across tournament infrastructure to silently monitor participants. Forensic sessions are tied to unique player identities, giving admins irrefutable evidence for ban hearings.",
        cta: "Learn more",
    },
    {
        icon: Building2,
        tag: "Esports Organizations",
        title: "Protect your competitive integrity",
        description: "From LAN events to online qualifiers, .p9th provides a single pane of glass for your security team. Detect and investigate cheating incidents before they escalate.",
        cta: "Learn more",
    },
    {
        icon: Users,
        tag: "Game Studios",
        title: "Built-in forensic audit trails",
        description: "Integrate .p9th into your existing anticheat infrastructure as a forensic layer. Every scan generates structured JSON reports, ready for ingestion into your SIEM or analytics pipeline.",
        cta: "Learn more",
    },
    {
        icon: Shield,
        tag: "Server Administrators",
        title: "One-click session scanning",
        description: "Generate a session ID, share it with a player, and receive a complete forensic report in seconds. No client software required on your end.",
        cta: "Learn more",
    },
]

export default function UseCasesPage() {
    return (
        <div className="min-h-screen bg-white text-black">
            {/* Hero */}
            <section className="pt-40 pb-24 px-6 container mx-auto max-w-5xl">
                <p className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-6">Use Cases</p>
                <h1 className="text-6xl md:text-8xl font-medium tracking-tight leading-[1.05] mb-8">
                    Built for every<br /><span className="font-black">competitive environment.</span>
                </h1>
                <p className="text-xl text-zinc-500 max-w-2xl leading-relaxed">
                    .p9th adapts to the needs of tournament organizers, game studios, and competitive communities of all sizes.
                </p>
            </section>

            {/* Cases */}
            <section className="pb-32 px-6">
                <div className="container mx-auto max-w-5xl space-y-px bg-zinc-100">
                    {cases.map((c) => {
                        const Icon = c.icon
                        return (
                            <div key={c.title} className="bg-white p-12 flex flex-col md:flex-row gap-10">
                                <div className="shrink-0">
                                    <div className="w-12 h-12 bg-zinc-50 border border-zinc-100 flex items-center justify-center">
                                        <Icon className="w-5 h-5 text-zinc-500" />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-3">
                                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">{c.tag}</span>
                                    <h2 className="text-2xl font-bold">{c.title}</h2>
                                    <p className="text-zinc-500 leading-relaxed">{c.description}</p>
                                    <Link href="#" className="inline-flex items-center gap-1.5 text-black font-bold text-sm hover:opacity-60 transition-opacity mt-2">
                                        {c.cta} <ChevronRight className="w-3.5 h-3.5" />
                                    </Link>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </section>
        </div>
    )
}
