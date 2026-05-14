export const metadata = {
    title: "Changelog | .p9th",
    description: "What's new in .p9th.",
}

const changes = [
    {
        version: "v1.2.0",
        date: "February 2026",
        type: "Feature",
        items: [
            "Added heuristic detection engine with Critical/Warning classification",
            "New admin user management portal at /admin/users",
            "Improved USN Journal forensic depth by 40%",
            "Thread stack scanning now covers all suspended threads",
        ],
    },
    {
        version: "v1.1.0",
        date: "January 2026",
        type: "Feature",
        items: [
            "Launched B&W minimalist UI redesign",
            "Service & Driver scanner now live",
            "Session identity tracing with cryptographic binding",
            "Real-time scan progress WebSocket support",
        ],
    },
    {
        version: "v1.0.0",
        date: "December 2025",
        type: "Launch",
        items: [
            "Initial public release of .p9th",
            "Core forensic scan engine",
            "Admin panel and user dashboards",
            "License key management system",
        ],
    },
]

export default function ChangelogPage() {
    return (
        <div className="min-h-screen bg-white text-black">
            <section className="pt-40 pb-16 px-6 container mx-auto max-w-3xl">
                <p className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-4">Changelog</p>
                <h1 className="text-5xl font-bold tracking-tight">What's new</h1>
                <p className="text-zinc-500 mt-4">Every update, improvement, and fix.</p>
            </section>

            <section className="pb-32 px-6">
                <div className="container mx-auto max-w-3xl space-y-16">
                    {changes.map((c) => (
                        <div key={c.version} className="flex gap-12">
                            <div className="shrink-0 w-32 text-right">
                                <p className="font-black text-black">{c.version}</p>
                                <p className="text-zinc-400 text-xs mt-1">{c.date}</p>
                                <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 border border-zinc-200 px-2 py-0.5 rounded inline-block mt-2">{c.type}</span>
                            </div>
                            <div className="border-l border-zinc-100 pl-12 flex-1">
                                <ul className="space-y-3">
                                    {c.items.map((item) => (
                                        <li key={item} className="text-zinc-600 text-sm flex items-start gap-2">
                                            <span className="text-black font-black mt-0.5">—</span>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    )
}
