export const metadata = {
    title: "Community | .p9th",
    description: "Join the .p9th community.",
}

export default function CommunityPage() {
    return (
        <div className="min-h-screen bg-white text-black">
            <section className="pt-40 pb-24 px-6 container mx-auto max-w-4xl text-center">
                <p className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-6">Community</p>
                <h1 className="text-6xl md:text-7xl font-medium tracking-tight leading-[1.05] mb-8">
                    Join the<br /><span className="font-black">.p9th community.</span>
                </h1>
                <p className="text-xl text-zinc-500 max-w-xl mx-auto mb-12">
                    Connect with other security researchers, tournament organizers, and developers building on .p9th.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <a
                        href="https://discord.gg"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-[#5865F2] text-white font-bold px-8 py-4 rounded-full hover:opacity-90 transition-all"
                    >
                        Join Discord →
                    </a>
                    <a
                        href="#"
                        className="border border-black text-black font-bold px-8 py-4 rounded-full hover:bg-zinc-50 transition-all"
                    >
                        GitHub Discussions →
                    </a>
                </div>
            </section>
        </div>
    )
}
