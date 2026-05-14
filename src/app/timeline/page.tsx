import Image from "next/image";
import React from "react";
import { Timeline } from "@/components/ui/timeline";

export default function TimelinePage() {
    const data = [
        {
            title: "v1.2.0",
            content: (
                <div className="space-y-8">
                    <div className="space-y-2">
                        <p className="text-black dark:text-white text-lg md:text-2xl font-bold tracking-tight">
                            A Leap in Detection Capability
                        </p>
                        <p className="text-zinc-500 dark:text-zinc-400 text-sm md:text-base leading-relaxed">
                            We introduced our most advanced heuristic engine yet, redesigning
                            the core scanning algorithms for unprecedented forensic depth.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-6 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800 rounded-3xl">
                            <div className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-2">Milestone</div>
                            <div className="text-sm font-medium text-zinc-600 dark:text-zinc-300">Heuristic engine with multi-threaded stack scanning and USN Journal binding.</div>
                        </div>
                        <div className="p-6 bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800 rounded-3xl">
                            <div className="text-xs font-black uppercase tracking-widest text-zinc-400 mb-2">Management</div>
                            <div className="text-sm font-medium text-zinc-600 dark:text-zinc-300">Complete Admin UI overhaul with real-time user lifecycle tracking.</div>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Image
                            src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?q=80&w=1000&auto=format&fit=crop"
                            alt="Security engine"
                            width={500}
                            height={500}
                            className="rounded-3xl object-cover h-40 md:h-60 lg:h-80 w-full grayscale hover:grayscale-0 transition-all duration-500"
                        />
                        <Image
                            src="https://images.unsplash.com/photo-1563986768609-322da13575f3?q=80&w=1000&auto=format&fit=crop"
                            alt="Admin Portal"
                            width={500}
                            height={500}
                            className="rounded-3xl object-cover h-40 md:h-60 lg:h-80 w-full grayscale hover:grayscale-0 transition-all duration-500"
                        />
                    </div>
                </div>
            ),
        },
        {
            title: "v1.1.0",
            content: (
                <div className="space-y-8">
                    <div className="space-y-2">
                        <p className="text-black dark:text-white text-lg md:text-2xl font-bold tracking-tight">
                            Refining the Experience
                        </p>
                        <p className="text-zinc-500 dark:text-zinc-400 text-sm md:text-base leading-relaxed">
                            Transitioned to a minimalist, high-contrast B&W aesthetic while
                            expanding the scanner to cover system drivers and hidden services.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Image
                            src="https://images.unsplash.com/photo-1558494949-ef010cbdcc51?q=80&w=1000&auto=format&fit=crop"
                            alt="Infrastructure"
                            width={500}
                            height={500}
                            className="rounded-3xl object-cover h-40 md:h-60 lg:h-80 w-full grayscale hover:grayscale-0 transition-all duration-500"
                        />
                        <Image
                            src="https://images.unsplash.com/photo-1614064641938-3bbee52942c7?q=80&w=1000&auto=format&fit=crop"
                            alt="Cybersecurity"
                            width={500}
                            height={500}
                            className="rounded-3xl object-cover h-40 md:h-60 lg:h-80 w-full grayscale hover:grayscale-0 transition-all duration-500"
                        />
                    </div>
                </div>
            ),
        },
        {
            title: "v1.0.0",
            content: (
                <div className="space-y-8">
                    <div className="space-y-2">
                        <p className="text-black dark:text-white text-lg md:text-2xl font-bold tracking-tight">
                            The Founding Chapter
                        </p>
                        <p className="text-zinc-500 dark:text-zinc-400 text-sm md:text-base leading-relaxed">
                            .p9th launched as a specialized forensic tool for competitive environments,
                            focusing on memory integrity and cryptographic identity binding.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <Image
                            src="https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop"
                            alt="Global impact"
                            width={500}
                            height={500}
                            className="rounded-3xl object-cover h-40 md:h-60 lg:h-80 w-full grayscale hover:grayscale-0 transition-all duration-500"
                        />
                        <Image
                            src="https://images.unsplash.com/photo-1517694712202-14dd9538aa97?q=80&w=1000&auto=format&fit=crop"
                            alt="Code base"
                            width={500}
                            height={500}
                            className="rounded-3xl object-cover h-40 md:h-60 lg:h-80 w-full grayscale hover:grayscale-0 transition-all duration-500"
                        />
                    </div>
                </div>
            ),
        },
    ];
    return (
        <div className="min-h-screen w-full bg-white dark:bg-neutral-950">
            <Timeline data={data} />
        </div>
    );
}
