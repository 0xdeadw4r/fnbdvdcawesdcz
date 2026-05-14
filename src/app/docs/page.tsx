export const metadata = {
    title: "Docs | .p9th",
    description: ".p9th technical documentation.",
}

const sections = [
    {
        title: "Getting Started",
        articles: ["Quick Start Guide", "Installing the Agent", "Your First Scan", "Understanding Report Output"],
    },
    {
        title: "Core Concepts",
        articles: ["Session Identity System", "Forensic Scan Pipeline", "Heuristic Classification", "USN Journal Analysis"],
    },
    {
        title: "API Reference",
        articles: ["Authentication", "POST /api/scan/start", "GET /api/scan/:id", "Webhook Payloads"],
    },
    {
        title: "Integrations",
        articles: ["Discord Bot", "Node.js SDK", "REST API", "Custom Webhooks"],
    },
]

export default function DocsPage() {
    return (
        <div className="min-h-screen bg-white text-black">
            <section className="pt-40 pb-16 px-6 border-b border-zinc-100">
                <div className="container mx-auto max-w-5xl">
                    <p className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-4">Documentation</p>
                    <h1 className="text-5xl font-bold tracking-tight">.p9th Docs</h1>
                    <p className="text-zinc-500 mt-4 text-lg">Everything you need to integrate and operate .p9th.</p>
                </div>
            </section>

            <section className="py-16 px-6">
                <div className="container mx-auto max-w-5xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
                    {sections.map((s) => (
                        <div key={s.title}>
                            <h2 className="font-bold text-sm uppercase tracking-widest text-zinc-400 mb-4">{s.title}</h2>
                            <ul className="space-y-2">
                                {s.articles.map((a) => (
                                    <li key={a}>
                                        <a href="#" className="text-sm text-zinc-700 hover:text-black transition-colors">{a}</a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    )
}
