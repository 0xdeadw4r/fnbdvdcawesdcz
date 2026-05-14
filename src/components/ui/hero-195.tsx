"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";
import { TracingBeam } from "@/components/ui/tracing-beam";
import { BorderBeam } from "@/components/ui/border-beam";

const dashboardImages = [
    {
        src: "/showcase/overview_v2.png",
        title: "Forensic Overview",
        description: "Deep-layer system monitoring and real-time risk assessment. v2 tracks every kernel call for total visibility.",
    },
    {
        src: "/showcase/sessions.png",
        title: "Session Management",
        description: "Manage forensic scan sessions and investigate historical logs with millisecond precision and full data integrity.",
    },
    {
        src: "/showcase/interface.png",
        title: "Elite Clean Interface",
        description: "Minimalist dashboard designed for high-stakes investigations. Completely decluttered for maximum focus.",
    },
];

const ScrollItem = ({ item, index }: { item: typeof dashboardImages[0]; index: number }) => {
    const ref = useRef<HTMLDivElement>(null);

    // Smooth scroll tracking with refined offsets
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start 90%", "end 10%"],
    });

    // Balanced Spring config: Moderate stiffness for responsiveness + smooth damping
    const springConfig = {
        stiffness: 100,
        damping: 30,
        mass: 1,
        restDelta: 0.001
    };

    // Refined 3D transforms
    const scale = useSpring(
        useTransform(scrollYProgress, [0, 0.4, 0.6, 1], [0.95, 1, 1, 0.95]),
        springConfig
    );
    const rotateX = useSpring(
        useTransform(scrollYProgress, [0, 0.5, 1], [10, 0, -10]),
        springConfig
    );
    const opacity = useSpring(
        useTransform(scrollYProgress, [0, 0.15, 0.85, 1], [0, 1, 1, 0]),
        springConfig
    );
    const translateZ = useSpring(
        useTransform(scrollYProgress, [0, 0.5, 1], [-40, 0, -40]),
        springConfig
    );

    // Subtle Y-parallax for the inner image
    const yInner = useSpring(
        useTransform(scrollYProgress, [0, 1], [15, -15]),
        springConfig
    );

    return (
        <div key={`content-${index}`} className="mb-40 md:mb-56 group" ref={ref}>
            <motion.div
                style={{
                    opacity,
                    perspective: "1200px",
                    transformStyle: "preserve-3d",
                    willChange: "transform, opacity",
                }}
                className="flex flex-col gap-8 md:gap-12"
            >
                {/* Text Section */}
                <div className="space-y-3 max-w-4xl px-2">
                    <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Sequence 0{index + 1}</span>
                        <div className="h-px w-6 bg-zinc-100" />
                    </div>
                    <h3 className="text-3xl md:text-5xl font-black tracking-tighter text-black uppercase">
                        {item.title}
                    </h3>
                    <p className="text-zinc-500 text-base md:text-lg leading-relaxed font-medium">
                        {item.description}
                    </p>
                </div>

                {/* Dashboard Container: Framed & 3D Animated */}
                <div className="max-w-5xl w-full mx-auto md:mx-0">
                    <motion.div
                        style={{
                            scale,
                            rotateX,
                            translateZ,
                        }}
                        className="relative rounded-xl md:rounded-2xl border border-zinc-200 overflow-hidden bg-zinc-50 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.15)]"
                    >
                        {/* Mac Window Controls Bar */}
                        <div className="h-8 md:h-10 bg-zinc-50/80 backdrop-blur-md border-b border-zinc-200 flex items-center px-4 gap-2">
                            <div className="w-2.5 h-2.5 rounded-full bg-zinc-200" />
                            <div className="w-2.5 h-2.5 rounded-full bg-zinc-200" />
                            <div className="w-2.5 h-2.5 rounded-full bg-zinc-200" />
                            <div className="ml-2 text-[10px] font-bold text-zinc-400 tracking-tight uppercase">.p9th App</div>
                        </div>

                        <div className="relative aspect-[16/10] w-full bg-white overflow-hidden">
                            <motion.div
                                style={{ y: yInner }}
                                className="relative w-full h-full"
                            >
                                <Image
                                    src={item.src}
                                    alt={item.title}
                                    fill
                                    className="object-contain p-0.5"
                                    priority={index === 0}
                                />
                            </motion.div>

                            {/* Subtle Reflection Overlay */}
                            <motion.div
                                style={{
                                    opacity: useTransform(scrollYProgress, [0, 0.5, 1], [0.05, 0.2, 0.05]),
                                    x: useTransform(scrollYProgress, [0, 1], ["-100%", "100%"])
                                }}
                                className="absolute inset-0 pointer-events-none bg-gradient-to-r from-transparent via-white/10 to-transparent skew-x-12 z-10"
                            />
                        </div>

                        <BorderBeam
                            size={400}
                            duration={10}
                            delay={index * 2}
                            colorFrom="#000000"
                            colorTo="#71717a"
                            borderWidth={1.5}
                        />
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};

export const Hero195 = () => {
    return (
        <TracingBeam className="px-6 py-32" maxWidth="max-w-7xl">
            <div className="max-w-7xl mx-auto antialiased relative">
                <header className="mb-32 text-center md:text-left px-2">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-50 border border-zinc-100 mb-8"
                    >
                        <span className="w-1 h-1 rounded-full bg-black" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Forensic Analysis</span>
                    </motion.div>

                    <motion.h2
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="text-5xl md:text-7xl font-black tracking-tighter mb-8 leading-tight text-black"
                    >
                        .p9th <br />
                        <span className="text-zinc-200">Refined.</span>
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.1 }}
                        className="text-zinc-400 text-lg md:text-xl max-w-xl leading-relaxed font-semibold italic"
                    >
                        Total system transparency. Zero performance cost. Sniper-like precision in kernel-level investigations.
                    </motion.p>
                </header>

                <div className="relative space-y-24">
                    {dashboardImages.map((item, index) => (
                        <ScrollItem key={index} item={item} index={index} />
                    ))}
                </div>
            </div>
        </TracingBeam>
    );
};
