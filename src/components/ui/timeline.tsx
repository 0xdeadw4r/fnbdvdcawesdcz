"use client";
import {
    useScroll,
    useTransform,
    motion,
} from "framer-motion";
import React, { useEffect, useRef, useState } from "react";

interface TimelineEntry {
    title: string;
    content: React.ReactNode;
}

export const Timeline = ({ data }: { data: TimelineEntry[] }) => {
    const ref = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const [height, setHeight] = useState(0);

    useEffect(() => {
        if (ref.current) {
            const rect = ref.current.getBoundingClientRect();
            setHeight(rect.height);
        }
    }, [ref]);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start 10%", "end 50%"],
    });

    const heightTransform = useTransform(scrollYProgress, [0, 1], [0, height]);
    const opacityTransform = useTransform(scrollYProgress, [0, 0.1], [0, 1]);

    return (
        <div
            className="w-full bg-white dark:bg-neutral-950 font-sans"
            ref={containerRef}
        >
            <div className="max-w-7xl mx-auto py-32 px-6 md:px-8 lg:px-10">
                <h2 className="text-4xl md:text-7xl font-black mb-6 text-black dark:text-white max-w-4xl tracking-tighter uppercase italic">
                    Our Evolution
                </h2>
                <p className="text-zinc-500 dark:text-zinc-400 text-lg md:text-xl max-w-2xl leading-relaxed font-medium">
                    The journey of .p9th — from a core forensic engine to the industry's
                    most comprehensive heuristic detection suite.
                </p>
            </div>

            <div ref={ref} className="relative max-w-7xl mx-auto pb-40">
                {data.map((item, index) => (
                    <div
                        key={index}
                        className="flex justify-start pt-10 md:pt-40 md:gap-10"
                    >
                        <div className="sticky flex flex-col md:flex-row z-40 items-center top-40 self-start max-w-xs lg:max-w-sm md:w-full">
                            <div className="h-10 absolute left-3 md:left-3 w-10 rounded-full bg-white dark:bg-zinc-950 flex items-center justify-center border border-zinc-200 dark:border-zinc-800 shadow-sm">
                                <div className="h-2 w-2 rounded-full bg-black dark:bg-white" />
                            </div>
                            <h3 className="hidden md:block text-2xl md:pl-20 md:text-5xl font-black text-black dark:text-white tracking-tighter uppercase italic">
                                {item.title}
                            </h3>
                        </div>

                        <div className="relative pl-20 pr-4 md:pl-4 w-full">
                            <h3 className="md:hidden block text-3xl mb-4 text-left font-black text-black dark:text-white uppercase italic">
                                {item.title}
                            </h3>
                            <div className="text-zinc-600 dark:text-zinc-400">
                                {item.content}
                            </div>
                        </div>
                    </div>
                ))}
                <div
                    style={{
                        height: height + "px",
                    }}
                    className="absolute md:left-8 left-8 top-0 overflow-hidden w-[1px] bg-zinc-100 dark:bg-zinc-900 [mask-image:linear-gradient(to_bottom,transparent_0%,black_10%,black_90%,transparent_100%)]"
                >
                    <motion.div
                        style={{
                            height: heightTransform,
                            opacity: opacityTransform,
                        }}
                        className="absolute inset-x-0 top-0 w-full bg-gradient-to-b from-transparent via-black dark:via-white to-transparent rounded-full"
                    />
                </div>
            </div>
        </div>
    );
};
