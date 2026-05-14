export default function FAQPage() {
    const faqs = [
        {
            question: "How do I receive my digital product?",
            answer: "Upon successful payment, your license key or access details will be delivered instantly to your user dashboard. You can also find your purchase history in your account settings.",
        },
        {
            question: "What is your refund policy for digital services?",
            answer: "Due to the nature of digital products, we generally do not offer refunds once a key has been activated or used. However, if you experience technical issues, our support team is available 24/7 to assist you.",
        },
        {
            question: "Do you offer technical support for setup?",
            answer: "Yes, we provide 24/7 technical support for all our products. You can reach out to us via the contact form or our community channels for help with installation or configuration.",
        },
        {
            question: "How long is my license valid?",
            answer: "License validity depends on the product purchased (e.g., 24-hour, 1-week, or lifetime access). Please check the product description for specific details before purchasing.",
        },
        {
            question: "Is my personal information secure?",
            answer: "We take security seriously. All transactions are encrypted, and we have a strict no-logs policy to ensure your digital privacy remains protected.",
        },
    ]

    return (
        <div className="container mx-auto px-4 py-12 md:px-6">
            <div className="mx-auto max-w-3xl">
                <h1 className="mb-8 text-center text-4xl font-bold tracking-tight text-primary">
                    Frequently Asked Questions
                </h1>

                <div className="space-y-4">
                    {faqs.map((faq, index) => (
                        <div key={index} className="rounded-lg border bg-card p-4">
                            <details className="group">
                                <summary className="flex cursor-pointer items-center justify-between font-medium list-none">
                                    <span>{faq.question}</span>
                                    <span className="transition group-open:rotate-180">
                                        <svg
                                            fill="none"
                                            height="24"
                                            shapeRendering="geometricPrecision"
                                            stroke="currentColor"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            strokeWidth="1.5"
                                            viewBox="0 0 24 24"
                                            width="24"
                                        >
                                            <path d="M6 9l6 6 6-6"></path>
                                        </svg>
                                    </span>
                                </summary>
                                <p className="group-open:animate-fadeIn mt-3 text-muted-foreground">
                                    {faq.answer}
                                </p>
                            </details>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
