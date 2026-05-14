"use client";
import React from "react";
import { motion } from "motion/react";

interface Testimonial {
    text: string;
    image: string;
    name: string;
    role: string;
}

export const TestimonialsColumn = (props: {
    className?: string;
    testimonials: Testimonial[];
    duration?: number;
}) => {
    return (
        <div className={props.className}>
            <motion.div
                animate={{
                    translateY: "-50%",
                }}
                transition={{
                    duration: props.duration || 10,
                    repeat: Infinity,
                    ease: "linear",
                    repeatType: "loop",
                }}
                className="flex flex-col gap-6 pb-6"
            >
                {[
                    ...new Array(2).fill(0).map((_, index) => (
                        <React.Fragment key={index}>
                            {props.testimonials.map(({ text, image, name, role }, i) => (
                                <div className="p-10 rounded-3xl border border-zinc-100 dark:border-zinc-900 bg-white dark:bg-black shadow-xl shadow-zinc-200/50 dark:shadow-none max-w-xs w-full" key={i}>
                                    <div className="text-zinc-600 dark:text-zinc-400 text-sm leading-relaxed mb-6 italic">"{text}"</div>
                                    <div className="flex items-center gap-3">
                                        <img
                                            width={40}
                                            height={40}
                                            src={image}
                                            alt={name}
                                            className="h-10 w-10 rounded-full grayscale hover:grayscale-0 transition-all duration-300 border border-zinc-200 dark:border-zinc-800"
                                        />
                                        <div className="flex flex-col">
                                            <div className="font-bold tracking-tight leading-5 text-black dark:text-white">{name}</div>
                                            <div className="text-[10px] uppercase font-black tracking-widest text-zinc-400 leading-5">{role}</div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </React.Fragment>
                    )),
                ]}
            </motion.div>
        </div>
    );
};
