import Link from "next/link"
import { BookOpen, FileText, MessageCircle, Github } from "lucide-react"

export const metadata = {
    title: "Resources | .p9th",
    description: "Documentation, guides, and community resources for .p9th.",
}

const resources = [
    {
        icon: BookOpen,
        title: "Documentation",
        description: "Complete technical reference for the .p9th API, CLI, and integration guides.",
        href: "/docs",
        cta: "Read docs",
    },
    {
        icon: FileText,
        title: "Changelog",
        description: "Stay up to date with every new feature, fix, and improvement we ship.",
        href: "/changelog",
        cta: "View changelog",
    },
    {
        icon: MessageCircle,
        title: "Community",
        description: "Join the .p9th community to discuss forensic techniques, share findings, and get help.",
        href: "/community",
        cta: "Join community",
    },
    {
        icon: Github,
        title: "GitHub",
        description: "Explore open-source components, sample integrations, and report issues.",
        href: "#",
        cta: "View on GitHub",
    },
]

export default function ResourcesPage() {
    return (
        <div className="min-h-screen bg-white text-black">
            {/* Hero */}
            <section className="pt-40 pb-24 px-6 container mx-auto max-w-5xl text-center">
                <p className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-6">Resources</p>
                <h1 className="text-6xl md:text-7xl font-medium tracking-tight leading-[1.05] mb-8">
                    Everything you<br /><span className="font-black">need to succeed.</span>
                </h1>
            </section>

            <section className="pb-32 px-6">
                <div className="container mx-auto max-w-5xl grid grid-cols-1 md:grid-cols-2 gap-px bg-zinc-100">
                    {resources.map((r) => {
                        const Icon = r.icon
                        return (
                            <Link key={r.title} href={r.href} className="group bg-white p-12 flex flex-col gap-4 hover:bg-zinc-50 transition-colors">
                                <Icon className="w-6 h-6 text-zinc-400 group-hover:text-black transition-colors" />
                                <h2 className="text-xl font-bold">{r.title}</h2>
                                <p className="text-zinc-500 text-sm leading-relaxed flex-1">{r.description}</p>
                                <span className="text-sm font-bold text-black group-hover:opacity-60 transition-opacity">{r.cta} →</span>
                            </Link>
                        )
                    })}
                </div>
            </section>
        </div>
    )
}
