export const metadata = {
    title: "Contact | .p9th",
    description: "Get in touch with the .p9th team.",
}

export default function ContactPage() {
    return (
        <div className="min-h-screen bg-white text-black">
            <section className="pt-40 pb-24 px-6 container mx-auto max-w-4xl">
                <p className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-6">Contact</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
                    <div>
                        <h1 className="text-5xl font-medium tracking-tight leading-tight mb-6">
                            Get in <span className="font-black">touch.</span>
                        </h1>
                        <p className="text-zinc-500 text-lg leading-relaxed mb-8">
                            Have questions about .p9th? Want to discuss enterprise integration? Our team is happy to help.
                        </p>
                        <div className="space-y-4">
                            <div>
                                <p className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-1">Support</p>
                                <a href="mailto:support@.p9th.com" className="text-black font-medium hover:opacity-60 transition-opacity">support@.p9th.com</a>
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-1">Enterprise</p>
                                <a href="mailto:enterprise@.p9th.com" className="text-black font-medium hover:opacity-60 transition-opacity">enterprise@.p9th.com</a>
                            </div>
                        </div>
                    </div>

                    <form className="flex flex-col gap-6">
                        <div>
                            <label className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2 block">Name</label>
                            <input type="text" placeholder="Your name" className="w-full border-b border-zinc-200 focus:border-black outline-none py-2 text-black bg-transparent transition-colors placeholder:text-zinc-300" />
                        </div>
                        <div>
                            <label className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2 block">Email</label>
                            <input type="email" placeholder="your@email.com" className="w-full border-b border-zinc-200 focus:border-black outline-none py-2 text-black bg-transparent transition-colors placeholder:text-zinc-300" />
                        </div>
                        <div>
                            <label className="text-xs font-bold uppercase tracking-widest text-zinc-400 mb-2 block">Message</label>
                            <textarea rows={4} placeholder="How can we help?" className="w-full border-b border-zinc-200 focus:border-black outline-none py-2 text-black bg-transparent transition-colors placeholder:text-zinc-300 resize-none" />
                        </div>
                        <button type="submit" className="w-full bg-black text-white font-bold py-4 rounded-full hover:bg-zinc-800 transition-all active:scale-95">
                            Send Message
                        </button>
                    </form>
                </div>
            </section>
        </div>
    )
}
