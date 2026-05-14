export const metadata = {
    title: "Terms & Privacy | .p9th",
    description: ".p9th Terms of Service and Privacy Policy.",
}

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-white text-black">
            <section className="pt-40 pb-32 px-6 container mx-auto max-w-3xl">
                <p className="text-sm font-bold uppercase tracking-widest text-zinc-400 mb-6">Legal</p>
                <h1 className="text-5xl font-bold tracking-tight mb-16">Terms &amp; Privacy</h1>

                <div className="space-y-16">
                    <div>
                        <h2 className="text-2xl font-bold mb-4">Privacy Policy</h2>
                        <p className="text-zinc-500 leading-relaxed">
                            At .p9th, we take your privacy seriously. We collect only the information necessary to process your orders and improve your experience. We do not sell or share your personal data with third parties for marketing purposes. We use SSL encryption to protect your payment information during transmission.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl font-bold mb-4">Terms of Service</h2>
                        <p className="text-zinc-500 leading-relaxed">
                            By accessing and using .p9th, you agree to be bound by these terms and conditions. All content on this platform, including software and technical documentation, is the property of .p9th. We reserve the right to modify prices and service availability at any time without prior notice.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-2xl font-bold mb-4">Refund Policy</h2>
                        <p className="text-zinc-500 leading-relaxed">
                            We aim for 100% satisfaction. Due to the nature of digital product delivery, refunds are generally not provided once a license key has been issued or activated. If you encounter a technical defect, please contact our support team within 24 hours of purchase.
                        </p>
                    </div>
                </div>

                <div className="mt-16 border-t border-zinc-100 pt-8">
                    <p className="text-zinc-400 text-sm">Last updated: February 2026. Contact us at <a href="mailto:legal@.p9th.com" className="text-black hover:opacity-60">legal@.p9th.com</a> with any questions.</p>
                </div>
            </section>
        </div>
    )
}
