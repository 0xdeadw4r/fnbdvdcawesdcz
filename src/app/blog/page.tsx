import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

export const metadata = {
    title: "Blog | .p9th",
    description: "Insights from the .p9th team on anticheat, forensics, and security.",
}

const posts = [
    {
        date: "Feb 2026",
        tag: "Engineering",
        title: "How USN Journal Analysis Catches What Signature Scans Miss",
        excerpt: "Traditional anticheat relies on signature matching — but modern cheats erase their tracks. Here's how forensic analysis of the NTFS USN Journal fills the gap.",
        slug: "#",
    },
    {
        date: "Jan 2026",
        tag: "Research",
        title: "Thread Stack Injection: A Deep Dive into Modern Cheat Techniques",
        excerpt: "We analyzed 50+ cheat samples and found a consistent pattern in how they inject into legitimate processes. Here's what we learned and how .p9th detects it.",
        slug: "#",
    },
    {
        date: "Jan 2026",
        tag: "Product",
        title: "Introducing .p9th: Next-Generation Forensic Anticheat",
        excerpt: "We built .p9th from scratch with one goal: to be the most forensically rigorous anticheat platform available to competitive gaming communities.",
        slug: "#",
    },
]

export default function BlogPage() {
    return (
        <div className="min-h-screen bg-white text-black">
            {/* Hero */}
            <section className="pt-40 pb-16 px-6 container mx-auto max-w-5xl">
                <p className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-6">Blog</p>
                <h1 className="text-6xl md:text-7xl font-medium tracking-tight leading-tight mb-8">
                    Insights &<br /><span className="font-black">Research.</span>
                </h1>
            </section>

            {/* Posts */}
            <section className="pb-32 px-6">
                <div className="container mx-auto max-w-5xl divide-y divide-zinc-100">
                    {posts.map((post) => (
                        <Link key={post.title} href={post.slug} className="group flex flex-col md:flex-row gap-8 py-12 hover:opacity-80 transition-opacity">
                            <div className="md:w-32 shrink-0">
                                <p className="text-zinc-400 text-sm">{post.date}</p>
                                <span className="text-xs font-bold uppercase tracking-widest text-zinc-400 border border-zinc-200 rounded px-2 py-0.5 inline-block mt-2">{post.tag}</span>
                            </div>
                            <div className="flex-1">
                                <h2 className="text-2xl font-bold mb-3 group-hover:text-zinc-700 transition-colors">{post.title}</h2>
                                <p className="text-zinc-500 leading-relaxed">{post.excerpt}</p>
                            </div>
                            <div className="shrink-0 self-center">
                                <ArrowUpRight className="w-5 h-5 text-zinc-300 group-hover:text-black transition-colors" />
                            </div>
                        </Link>
                    ))}
                </div>
            </section>
        </div>
    )
}
