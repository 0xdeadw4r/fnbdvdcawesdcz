"use client";
import React from "react";
import Link from "next/link";

export default function ProductPage() {
    return (
        <div className="min-h-screen bg-white dark:bg-neutral-950 text-black dark:text-white flex flex-col items-center justify-center px-6 text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight">
                .p9th Forensic Suite
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 max-w-2xl text-lg mb-10">
                Next-generation anticheat and digital forensic solutions. Our product suite
                includes heuristic detection, USN Journal analysis, and real-time scanning.
            </p>

            <div className="flex flex-col md:flex-row gap-4">
                <Link
                    href="/timeline"
                    className="bg-black text-white dark:bg-white dark:text-black px-8 py-3 rounded-full font-bold hover:opacity-90 transition-all"
                >
                    View Our Journey
                </Link>
                <Link
                    href="/"
                    className="border border-zinc-200 dark:border-zinc-800 px-8 py-3 rounded-full font-bold hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-all"
                >
                    Back to Home
                </Link>
            </div>

            <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl w-full">
                <div className="p-8 border border-zinc-100 dark:border-zinc-900 rounded-2xl text-left bg-zinc-50/50 dark:bg-zinc-900/50">
                    <h3 className="text-xl font-bold mb-3">Forensic Depth</h3>
                    <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                        Deep analysis of system logs and memory structures to detect even the most subtle anomalies.
                    </p>
                </div>
                <div className="p-8 border border-zinc-100 dark:border-zinc-900 rounded-2xl text-left bg-zinc-50/50 dark:bg-zinc-900/50">
                    <h3 className="text-xl font-bold mb-3">Real-time Scanning</h3>
                    <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                        Live monitoring of process behavior and thread execution for immediate threat identification.
                    </p>
                </div>
                <div className="p-8 border border-zinc-100 dark:border-zinc-900 rounded-2xl text-left bg-zinc-50/50 dark:bg-zinc-900/50">
                    <h3 className="text-xl font-bold mb-3">Admin Overhaul</h3>
                    <p className="text-zinc-500 dark:text-zinc-400 text-sm">
                        Powerful administrative tools for managing users, licenses, and scan results with ease.
                    </p>
                </div>
            </div>
        </div>
    );
}
