"use client";
import { TestimonialsColumn } from "@/components/ui/testimonials-columns-1";
import { motion } from "motion/react";

const testimonials = [
    {
        text: ".p9th is the only anti-cheat that identifies the source of kernel exploits instead of just flagging them. Exceptional depth.",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop",
        name: "Alex Volkov",
        role: "Security Researcher",
    },
    {
        text: "The integration was seamless. Our league went from daily cheater complaints to zero verified incidents in the first month.",
        image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop",
        name: "Sarah Jenkins",
        role: "Tournament Director",
    },
    {
        text: "Behavioral AI detection is the future. .p9th caught a private bypass that traditional signature scanners missed completely.",
        image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=100&auto=format&fit=crop",
        name: "Marco Rossi",
        role: "Lead Systems Admin",
    },
    {
        text: "The admin panel gives us unprecedented visibility into process trees. It's a goldmine for forensic analysis.",
        image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=100&auto=format&fit=crop",
        name: "Lena Schmidt",
        role: "Forensic Analyst",
    },
    {
        text: "Zero performance impact on our players while maintaining kernel-level integrity. Best-in-class protection for competitive play.",
        image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=100&auto=format&fit=crop",
        name: "David Tanaka",
        role: "eSports Arena Owner",
    },
    {
        text: "Heuristic detection engine is game-changing. It identified an obscure thread hijacking attempt that no other tool could see.",
        image: "https://images.unsplash.com/photo-1580489944761-15a19d654956?q=80&w=100&auto=format&fit=crop",
        name: "Aliza Khan",
        role: "Vulnerability Auditor",
    },
    {
        text: "We switched from a competitor and never looked back. The cryptographic identity binding is a masterpiece of security.",
        image: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?q=80&w=100&auto=format&fit=crop",
        name: "Farhan Sidd",
        role: "League Developer",
    },
    {
        text: "Their support team understands the technical nuances of Windows internals. It's security for engineers, by engineers.",
        image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop",
        name: "Sana Sheikh",
        role: "CTO, G-Secure",
    },
    {
        text: "Detected and blocked a Bluepill-style hypervisor bypass within seconds of deployment. Truly next-generation security.",
        image: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=100&auto=format&fit=crop",
        name: "Hassan Ali",
        role: "Kernel Specialist",
    },
];

const firstColumn = testimonials.slice(0, 3);
const secondColumn = testimonials.slice(3, 6);
const thirdColumn = testimonials.slice(6, 9);

export const Testimonials = () => {
    return (
        <section className="bg-white dark:bg-black py-32 relative overflow-hidden">
            <div className="container z-10 mx-auto px-6">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                    viewport={{ once: true }}
                    className="flex flex-col items-center justify-center max-w-[800px] mx-auto text-center mb-20"
                >
                    <div className="flex justify-center mb-6">
                        <div className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-400 border border-zinc-100 dark:border-zinc-900 px-4 py-1 rounded-full">
                            Social Proof
                        </div>
                    </div>

                    <h2 className="text-4xl md:text-6xl font-black tracking-tighter text-black dark:text-white uppercase italic">
                        What the experts say
                    </h2>
                    <p className="mt-6 text-zinc-500 dark:text-zinc-400 text-lg md:text-xl font-medium max-w-2xl leading-relaxed">
                        Trusted by lead security researchers, tournament organizers, and
                        forensic analysts worldwide.
                    </p>
                </motion.div>

                <div className="flex justify-center gap-6 mt-10 [mask-image:linear-gradient(to_bottom,transparent,black_15%,black_85%,transparent)] max-h-[840px] overflow-hidden">
                    <TestimonialsColumn testimonials={firstColumn} duration={25} />
                    <TestimonialsColumn testimonials={secondColumn} className="hidden md:block" duration={30} />
                    <TestimonialsColumn testimonials={thirdColumn} className="hidden lg:block" duration={27} />
                </div>
            </div>
        </section>
    );
};
