export const metadata = {
    title: "About | .p9th",
    description: "The story behind .p9th.",
}

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-white text-black">
            <section className="pt-40 pb-24 px-6 container mx-auto max-w-5xl">
                <p className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-6">About</p>
                <h1 className="text-6xl md:text-8xl font-medium tracking-tight leading-[1.05] mb-16">
                    Built to protect<br /><span className="font-black">competitive integrity.</span>
                </h1>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-16 border-t border-zinc-100 pt-16">
                    <div>
                        <h2 className="text-2xl font-bold mb-4">Our Mission</h2>
                        <p className="text-zinc-500 leading-relaxed text-lg">
                            .p9th was created with a single purpose: to give competitive gaming communities and esports organizations access to forensic-grade anticheat technology — without the complexity of traditional enterprise security solutions.
                        </p>
                    </div>
                    <div>
                        <h2 className="text-2xl font-bold mb-4">How We&apos;re Different</h2>
                        <p className="text-zinc-500 leading-relaxed text-lg">
                            Rather than relying on signature databases that cheaters can evade, .p9th operates at the forensic layer — analyzing kernel structures, thread stacks, and filesystem journals to uncover evidence that persists even after cleanup attempts.
                        </p>
                    </div>
                </div>

                <div className="mt-24 border-t border-zinc-100 pt-16">
                    <blockquote className="text-3xl font-medium text-zinc-700 leading-relaxed max-w-3xl">
                        &quot;We believe fair play isn&apos;t just a rule — it&apos;s a right. .p9th gives organizers the tools to enforce it.&quot;
                    </blockquote>
                    <p className="mt-6 text-zinc-400 font-bold text-sm uppercase tracking-widest">— Team .p9th</p>
                </div>
            </section>
        </div>
    )
}
