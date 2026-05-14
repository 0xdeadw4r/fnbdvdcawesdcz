export default function LegalPage() {
    return (
        <div className="container mx-auto px-4 py-12 md:px-6">
            <div className="mx-auto max-w-3xl space-y-12">
                <div className="text-center">
                    <h1 className="text-4xl font-bold tracking-tight text-primary">Legal Information</h1>
                    <p className="mt-4 text-muted-foreground">
                        Transparency and trust are at the core of our business.
                    </p>
                </div>

                <section className="space-y-4">
                    <h2 className="text-2xl font-bold">Privacy Policy</h2>
                    <p className="text-muted-foreground">
                        At .p9th, we take your privacy seriously. We collect only the information necessary to process your digital orders and improve your experience. We do not sell or share your personal data with third parties for marketing purposes.
                    </p>
                    <p className="text-muted-foreground">
                        We use secure encryption (SSL) to protect your payment information during transmission. Your digital transaction details are handled with the highest level of security.
                    </p>
                </section>

                <section className="mb-8">
                    <h2 className="text-xl font-semibold mb-4 text-primary uppercase tracking-wider underline underline-offset-4">Terms & Conditions</h2>
                    <p className="text-muted-foreground leading-relaxed">
                        By accessing and using this website, you agree to be bound by these terms and conditions. All content on this site, including software descriptions and technical text, is the property of .p9th.
                    </p>
                    <p className="text-muted-foreground">
                        We reserve the right to modify prices and service availability at any time without prior notice. In the event of a system error, we reserve the right to cancel any orders placed under incorrect conditions.
                    </p>
                </section>

                <section className="space-y-4">
                    <h2 className="text-2xl font-bold">Refund Policy</h2>
                    <p className="text-muted-foreground">
                        We aim for 100% satisfaction with our digital services. Due to the irreversible nature of digital product delivery, refunds are generally not provided once a license key has been issued or activated.
                    </p>
                    <p className="text-muted-foreground">
                        If you encounter a technical defect or failure in our service, please contact our support team within 24 hours of purchase. We will investigate the issue and provide a replacement or resolution if the error is on our end.
                    </p>
                </section>
            </div>
        </div>
    )
}
