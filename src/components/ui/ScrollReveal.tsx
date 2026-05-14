"use client";

import { motion, useInView, useAnimation, Variant } from "framer-motion";
import { useRef, useEffect } from "react";
import { cn } from "@/lib/utils";

interface ScrollRevealProps {
    children: React.ReactNode;
    width?: "fit-content" | "100%";
    className?: string;
    delay?: number;
    direction?: "up" | "down" | "left" | "right" | "none";
    distance?: number;
    duration?: number;
}

export const ScrollReveal = ({
    children,
    width = "100%",
    className,
    delay = 0,
    direction = "up",
    distance = 30,
    duration = 0.5
}: ScrollRevealProps) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-10%" });
    const mainControls = useAnimation();

    useEffect(() => {
        if (isInView) {
            mainControls.start("visible");
        }
    }, [isInView, mainControls]);

    const getVariants = (): { hidden: Variant; visible: Variant } => {
        let hidden: Variant = { opacity: 0 };

        switch (direction) {
            case "up":
                hidden = { ...hidden, y: distance };
                break;
            case "down":
                hidden = { ...hidden, y: -distance };
                break;
            case "left":
                hidden = { ...hidden, x: distance };
                break;
            case "right":
                hidden = { ...hidden, x: -distance };
                break;
        }

        return {
            hidden,
            visible: {
                opacity: 1,
                x: 0,
                y: 0,
                transition: {
                    duration,
                    delay,
                    ease: "easeOut"
                }
            }
        };
    };

    return (
        <div ref={ref} style={{ position: "relative", width, overflow: "hidden" }} className={className}>
            <motion.div
                variants={getVariants()}
                initial="hidden"
                animate={mainControls}
            >
                {children}
            </motion.div>
        </div>
    );
};
