"use client";

import { motion, useInView, Variants } from "framer-motion";
import { useRef } from "react";
import { cn } from "@/lib/utils";

interface TypewriterEffectProps {
    text: string | string[];
    className?: string;
    cursorClassName?: string;
    speed?: number;
    delay?: number;
    loop?: boolean;
    deleteSpeed?: number;
    pauseFor?: number;
}

const defaultVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 }
};

export const TypewriterEffect = ({
    text,
    className,
    cursorClassName,
    speed = 0.05,
    delay = 0,
}: TypewriterEffectProps) => {
    const textArray = Array.isArray(text) ? text : [text];
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-20%" });

    return (
        <div
            ref={ref}
            className={cn(
                "font-bold text-center",
                className
            )}
        >
            <motion.span
                initial="hidden"
                animate={isInView ? "visible" : "hidden"}
                transition={{ staggerChildren: speed, delayChildren: delay }}
                aria-hidden
            >
                {textArray.map((line, lineIndex) => (
                    <span key={lineIndex} className="block whitespace-pre-wrap"> {/* Handle multi-line */}
                        {line.split("").map((char, charIndex) => (
                            <motion.span
                                key={`${lineIndex}-${charIndex}`}
                                variants={defaultVariants}
                            >
                                {char}
                            </motion.span>
                        ))}
                        {lineIndex < textArray.length - 1 && "\n"} {/* Add newline for arrays */}
                    </span>
                ))}
            </motion.span>
            {/* Cursor Effect - Optional */}
            <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, repeat: Infinity, ease: "linear" }}
                className={cn(
                    "inline-block w-[4px] h-[1em] bg-white ml-1 align-middle",
                    cursorClassName
                )}
            />
        </div>
    );
};
