"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { MoveRight } from "lucide-react";
import { Button } from "@/components/ui/button";

function Hero() {
    const [titleNumber, setTitleNumber] = useState(0);
    const titles = useMemo(
        () => ["Forensic", "Advanced", "Stealthy", "Undetected", "Powerful", "Reliable"],
        []
    );

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (titleNumber === titles.length - 1) {
                setTitleNumber(0);
            } else {
                setTitleNumber(titleNumber + 1);
            }
        }, 4000);
        return () => clearTimeout(timeoutId);
    }, [titleNumber, titles]);

    return (
        <div className="w-full px-6">
            <div className="container mx-auto">
                <div className="flex gap-8 py-16 md:py-24 lg:py-40 items-center justify-center flex-col w-full">
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        <Button asChild variant="secondary" size="sm" className="gap-4 rounded-full px-5 md:px-6 shadow-sm border border-zinc-100 bg-zinc-50/50 backdrop-blur-sm text-xs md:text-sm">
                            <Link href="/blog">
                                Read our launch article <MoveRight className="w-4 h-4 text-zinc-400" />
                            </Link>
                        </Button>
                    </motion.div>

                    <div className="flex gap-4 flex-col items-center w-full">
                        <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl max-w-4xl tracking-tighter text-center font-normal leading-[1.1] w-full">
                            <span className="text-zinc-400 block sm:inline">Security that is</span>{" "}
                            <span className="relative flex w-full justify-center overflow-hidden text-center h-[1.2em] md:h-auto md:pb-4 md:pt-1">
                                &nbsp;
                                {titles.map((title, index) => (
                                    <motion.span
                                        key={index}
                                        className="absolute font-black italic text-black"
                                        initial={{ opacity: 0, y: "-100" }}
                                        transition={{ type: "spring", stiffness: 50, damping: 15 }}
                                        animate={
                                            titleNumber === index
                                                ? {
                                                    y: 0,
                                                    opacity: 1,
                                                }
                                                : {
                                                    y: titleNumber > index ? -100 : 100,
                                                    opacity: 0,
                                                }
                                        }
                                    >
                                        {title}
                                    </motion.span>
                                ))}
                            </span>
                        </h1>

                        <p className="text-base md:text-lg lg:text-xl leading-relaxed tracking-tight text-zinc-500 max-w-2xl text-center mt-4 px-4 md:px-0">
                            .p9th operates at the forensic layer of the OS — going far deeper than signature-based detection.
                            Experience Kernel-Level Integrity and Evolutionary Obfuscation.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-3 md:gap-4 pt-4 w-full sm:w-auto px-6 sm:px-0">
                        <Button asChild size="lg" className="w-full sm:w-auto rounded-full px-8 md:px-10 py-6 md:py-7 text-sm md:text-base font-bold bg-black text-white hover:bg-zinc-800 transition-all active:scale-95 shadow-2xl shadow-black/20 group">
                            <Link href="/register">
                                Get started for Windows <MoveRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                            </Link>
                        </Button>
                        <Button
                            asChild
                            variant="ghost"
                            size="lg"
                            className="w-full sm:w-auto rounded-full px-8 md:px-10 py-6 md:py-7 text-sm md:text-base font-medium text-zinc-600 hover:text-black hover:bg-zinc-100 transition-all"
                        >
                            <Link href="/use-cases">Explore use cases</Link>
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export { Hero };
