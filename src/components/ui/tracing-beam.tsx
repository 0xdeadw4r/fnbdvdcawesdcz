"use client";
import React, { useEffect, useRef, useState, useMemo } from "react";
import {
    motion,
    useTransform,
    useScroll,
    useSpring,
} from "framer-motion";
import { cn } from "@/lib/utils";

export const TracingBeam = ({
    children,
    className,
    maxWidth = "max-w-4xl",
}: {
    children: React.ReactNode;
    className?: string;
    maxWidth?: string;
}) => {
    const ref = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ["start start", "end start"],
    });

    const contentRef = useRef<HTMLDivElement>(null);
    const [svgHeight, setSvgHeight] = useState(0);

    useEffect(() => {
        if (contentRef.current) {
            setSvgHeight(contentRef.current.offsetHeight);
        }
    }, [children]); // Re-calculate if children change

    // Softer spring for a more premium "liquid" trailing effect
    const springConfig = useMemo(() => ({
        stiffness: 80,
        damping: 25,
        restDelta: 0.001
    }), []);

    const y1 = useSpring(
        useTransform(scrollYProgress, [0, 0.8], [50, svgHeight]),
        springConfig
    );
    const y2 = useSpring(
        useTransform(scrollYProgress, [0, 1], [50, svgHeight - 200]),
        springConfig
    );

    return (
        <motion.div
            ref={ref}
            className={cn("relative w-full mx-auto h-full", maxWidth, className)}
        >
            <div className="absolute -left-4 md:-left-20 top-3 pointer-events-none">
                <motion.div
                    transition={{
                        duration: 0.2,
                        delay: 0.5,
                    }}
                    animate={{
                        boxShadow:
                            scrollYProgress.get() > 0
                                ? "none"
                                : "rgba(0, 0, 0, 0.05) 0px 3px 8px",
                    }}
                    className="ml-[27px] h-4 w-4 rounded-full border border-zinc-200 shadow-sm flex items-center justify-center bg-white"
                >
                    <motion.div
                        transition={{
                            duration: 0.2,
                            delay: 0.5,
                        }}
                        animate={{
                            backgroundColor: scrollYProgress.get() > 0 ? "white" : "rgb(0 0 0)",
                            borderColor: scrollYProgress.get() > 0 ? "white" : "rgb(0 0 0)",
                        }}
                        className="h-2 w-2 rounded-full border border-zinc-300 bg-white"
                    />
                </motion.div>
                <svg
                    viewBox={`0 0 20 ${svgHeight}`}
                    width="20"
                    height={svgHeight}
                    className="ml-4 block"
                    aria-hidden="true"
                >
                    <motion.path
                        d={`M 1 0V -36 l 18 24 V ${svgHeight * 0.8} l -18 24V ${svgHeight}`}
                        fill="none"
                        stroke="currentColor"
                        className="text-zinc-200"
                        strokeOpacity="0.5"
                    />
                    <motion.path
                        d={`M 1 0V -36 l 18 24 V ${svgHeight * 0.8} l -18 24V ${svgHeight}`}
                        fill="none"
                        stroke="url(#beam-gradient)"
                        strokeWidth="2"
                        className="motion-reduce:hidden"
                    />
                    <defs>
                        <motion.linearGradient
                            id="beam-gradient"
                            gradientUnits="userSpaceOnUse"
                            x1="0"
                            x2="0"
                            y1={y1}
                            y2={y2}
                        >
                            <stop stopColor="#000000" stopOpacity="0" />
                            <stop stopColor="#000000" />
                            <stop offset="0.5" stopColor="#71717a" />
                            <stop offset="1" stopColor="#000000" stopOpacity="0" />
                        </motion.linearGradient>
                    </defs>
                </svg>
            </div>
            <div ref={contentRef} className="relative z-10">
                {children}
            </div>
        </motion.div>
    );
};
