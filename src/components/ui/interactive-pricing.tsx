"use client";

import { motion, useSpring } from "framer-motion";
import React, {
    useState,
    useRef,
    useEffect,
    createContext,
    useContext,
} from "react";
import confetti from "canvas-confetti";
import Link from "next/link";
import { Check, Star as LucideStar } from "lucide-react";
import NumberFlow from "@number-flow/react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// --- UTILITY FUNCTIONS ---

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function useMediaQuery(query: string) {
    const [value, setValue] = useState(false);

    useEffect(() => {
        function onChange(event: MediaQueryListEvent) {
            setValue(event.matches);
        }

        const result = matchMedia(query);
        result.addEventListener("change", onChange);
        setValue(result.matches);

        return () => result.removeEventListener("change", onChange);
    }, [query]);

    return value;
}

// --- BASE UI COMPONENTS (BUTTON) ---

const buttonVariants = cva(
    "inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
    {
        variants: {
            variant: {
                default: "bg-primary text-primary-foreground hover:bg-primary/90",
                destructive:
                    "bg-destructive text-destructive-foreground hover:bg-destructive/90",
                outline:
                    "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
                secondary:
                    "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                ghost: "hover:bg-accent hover:text-accent-foreground",
                link: "text-primary underline-offset-4 hover:underline",
            },
            size: {
                default: "h-10 px-4 py-2",
                sm: "h-9 rounded-md px-3",
                lg: "h-11 rounded-md px-8",
                icon: "h-10 w-10",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    },
);

export interface ButtonProps
    extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
    asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant, size, asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "button";
        return (
            <Comp
                className={cn(buttonVariants({ variant, size, className }))}
                ref={ref}
                {...props}
            />
        );
    },
);
Button.displayName = "Button";

// --- INTERACTIVE STARFIELD ---

function Star({
    mousePosition,
    containerRef,
}: {
    mousePosition: { x: number | null; y: number | null };
    containerRef: React.RefObject<HTMLDivElement | null>;
}) {
    const [initialPos] = useState({
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
    });

    const springConfig = { stiffness: 100, damping: 15, mass: 0.1 };
    const springX = useSpring(0, springConfig);
    const springY = useSpring(0, springConfig);

    useEffect(() => {
        if (
            !containerRef.current ||
            mousePosition.x === null ||
            mousePosition.y === null
        ) {
            springX.set(0);
            springY.set(0);
            return;
        }

        const containerRect = containerRef.current.getBoundingClientRect();
        const starX =
            containerRect.left +
            (parseFloat(initialPos.left) / 100) * containerRect.width;
        const starY =
            containerRect.top +
            (parseFloat(initialPos.top) / 100) * containerRect.height;

        const deltaX = mousePosition.x - starX;
        const deltaY = mousePosition.y - starY;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

        const radius = 600; // Radius of magnetic influence

        if (distance < radius) {
            const force = 1 - distance / radius;
            const pullX = deltaX * force * 0.5;
            const pullY = deltaY * force * 0.5;
            springX.set(pullX);
            springY.set(pullY);
        } else {
            springX.set(0);
            springY.set(0);
        }
    }, [mousePosition, initialPos, containerRef, springX, springY]);

    return (
        <motion.div
            className="absolute bg-foreground rounded-full"
            style={{
                top: initialPos.top,
                left: initialPos.left,
                width: `${1 + Math.random() * 2}px`,
                height: `${1 + Math.random() * 2}px`,
                x: springX,
                y: springY,
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.4, 0] }}
            transition={{
                duration: 2 + Math.random() * 3,
                repeat: Infinity,
                delay: Math.random() * 5,
            }}
        />
    );
}

function InteractiveStarfield({
    mousePosition,
    containerRef,
}: {
    mousePosition: { x: number | null; y: number | null };
    containerRef: React.RefObject<HTMLDivElement | null>;
}) {
    const [hasMounted, setHasMounted] = useState(false);

    useEffect(() => {
        setHasMounted(true);
    }, []);

    if (!hasMounted) return null;

    return (
        <div className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none opacity-20">
            {Array.from({ length: 80 }).map((_, i) => (
                <Star
                    key={`star-${i}`}
                    mousePosition={mousePosition}
                    containerRef={containerRef}
                />
            ))}
        </div>
    );
}

// --- PRICING COMPONENT LOGIC ---

// Interfaces
interface PricingPlan {
    name: string;
    price: string;
    yearlyPrice: string;
    features: string[];
    description: string;
    buttonText: string;
    href: string;
    isPopular?: boolean;
}

interface PricingSectionProps {
    plans: PricingPlan[];
    title?: string;
    description?: string;
}

// Context for state management
const PricingContext = createContext<{
    isMonthly: boolean;
    setIsMonthly: (value: boolean) => void;
}>({
    isMonthly: true,
    setIsMonthly: () => { },
});

// Main PricingSection Component
export function PricingSection({
    plans,
    title = "Simple Pricing",
    description = "Choose the plan that's right for you.",
}: PricingSectionProps) {
    const [isMonthly, setIsMonthly] = useState(true);
    const containerRef = useRef<HTMLDivElement>(null);
    const [mousePosition, setMousePosition] = useState<{
        x: number | null;
        y: number | null;
    }>({ x: null, y: null });

    const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
        const { clientX, clientY } = event;
        setMousePosition({ x: clientX, y: clientY });
    };

    return (
        <PricingContext.Provider value={{ isMonthly, setIsMonthly }}>
            <div
                ref={containerRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setMousePosition({ x: null, y: null })}
                className="relative w-full bg-white py-24 sm:py-32"
            >
                <InteractiveStarfield
                    mousePosition={mousePosition}
                    containerRef={containerRef}
                />
                <div className="relative z-10 container mx-auto px-4 md:px-6">
                    <div className="max-w-3xl mx-auto text-center space-y-6 mb-16">
                        <h2 className="text-4xl md:text-6xl font-black tracking-tighter uppercase italic text-black">
                            {title}
                        </h2>
                        <p className="text-zinc-500 text-lg font-medium whitespace-pre-line max-w-xl mx-auto">
                            {description}
                        </p>
                    </div>
                    <PricingToggle />
                    <div className="mt-16 grid grid-cols-1 lg:grid-cols-4 items-start gap-8">
                        {plans.map((plan, index) => (
                            <PricingCard key={index} plan={plan} index={index} />
                        ))}
                    </div>
                </div>
            </div>
        </PricingContext.Provider>
    );
}

// Pricing Toggle Component
function PricingToggle() {
    const { isMonthly, setIsMonthly } = useContext(PricingContext);
    const monthlyBtnRef = useRef<HTMLButtonElement>(null);
    const annualBtnRef = useRef<HTMLButtonElement>(null);

    const [pillStyle, setPillStyle] = useState({});

    useEffect(() => {
        const btnRef = isMonthly ? monthlyBtnRef : annualBtnRef;
        if (btnRef.current) {
            setPillStyle({
                width: btnRef.current.offsetWidth,
                left: btnRef.current.offsetLeft,
            });
        }
    }, [isMonthly]);

    const handleToggle = (monthly: boolean) => {
        if (isMonthly === monthly) return;
        setIsMonthly(monthly);

        if (!monthly) {
            const rect = annualBtnRef.current?.getBoundingClientRect();
            if (!rect) return;

            const originX = (rect.left + rect.width / 2) / window.innerWidth;
            const originY = (rect.top + rect.height / 2) / window.innerHeight;

            confetti({
                particleCount: 150,
                spread: 70,
                origin: { x: originX, y: originY },
                colors: ["#000000", "#ffffff", "#71717a"],
                ticks: 200,
                gravity: 1,
                decay: 0.94,
                startVelocity: 30,
            });
        }
    };

    return (
        <div className="flex justify-center">
            <div className="relative flex w-fit items-center rounded-full bg-zinc-50 border border-zinc-100 p-1 shadow-sm">
                <motion.div
                    className="absolute h-[calc(100%-8px)] rounded-full bg-black shadow-lg"
                    animate={{
                        width: (pillStyle as any).width || 0,
                        left: (pillStyle as any).left || 0,
                    }}
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
                <button
                    ref={monthlyBtnRef}
                    onClick={() => handleToggle(true)}
                    className={cn(
                        "relative z-10 rounded-full px-8 py-2.5 text-xs font-black uppercase tracking-widest transition-colors",
                        isMonthly
                            ? "text-white"
                            : "text-zinc-400 hover:text-zinc-600",
                    )}
                >
                    Monthly
                </button>
                <button
                    ref={annualBtnRef}
                    onClick={() => handleToggle(false)}
                    className={cn(
                        "relative z-10 rounded-full px-8 py-2.5 text-xs font-black uppercase tracking-widest transition-colors",
                        !isMonthly
                            ? "text-white"
                            : "text-zinc-400 hover:text-zinc-600",
                    )}
                >
                    Yearly
                    <span
                        className={cn(
                            "ml-2",
                            !isMonthly ? "text-white/60" : "text-zinc-300",
                        )}
                    >
                        (-20%)
                    </span>
                </button>
            </div>
        </div>
    );
}

// Pricing Card Component
function PricingCard({ plan, index }: { plan: PricingPlan; index: number }) {
    const { isMonthly } = useContext(PricingContext);
    const isDesktop = useMediaQuery("(min-width: 1024px)");

    return (
        <motion.div
            initial={{ y: 30, opacity: 0 }}
            whileInView={{
                y: plan.isPopular && isDesktop ? -10 : 0,
                opacity: 1,
            }}
            viewport={{ once: true }}
            transition={{
                duration: 0.8,
                type: "spring",
                stiffness: 100,
                damping: 25,
                delay: index * 0.1,
            }}
            className={cn(
                "rounded-2xl p-8 flex flex-col relative transition-all duration-500",
                plan.isPopular
                    ? "bg-black text-white shadow-[0_20px_50px_rgba(0,0,0,0.15)] ring-2 ring-black"
                    : "bg-white text-black border border-zinc-100 hover:border-black/10 hover:shadow-xl",
            )}
        >
            {plan.isPopular && (
                <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 z-20">
                    <div className="bg-white text-black py-1.5 px-4 rounded-full flex items-center gap-1.5 border border-zinc-100 shadow-sm">
                        <LucideStar className="h-3 w-3 fill-current" />
                        <span className="text-[10px] uppercase font-black tracking-widest">
                            Most Popular
                        </span>
                    </div>
                </div>
            )}
            <div className="flex-1 flex flex-col">
                <h3 className="text-xl font-black italic uppercase tracking-tight">{plan.name}</h3>
                <p className={cn(
                    "mt-2 text-xs font-bold uppercase tracking-widest",
                    plan.isPopular ? "text-zinc-400" : "text-zinc-500"
                )}>
                    {plan.description}
                </p>
                <div className="mt-8 flex items-baseline gap-x-1">
                    <span className="text-5xl font-black italic tracking-tighter">
                        <NumberFlow
                            value={
                                isMonthly ? Number(plan.price) : Number(plan.yearlyPrice)
                            }
                            format={{
                                style: "currency",
                                currency: "USD",
                                minimumFractionDigits: 0,
                            }}
                        />
                    </span>
                    <span className={cn(
                        "text-xs font-black uppercase tracking-widest",
                        plan.isPopular ? "text-zinc-500" : "text-zinc-400"
                    )}>
                        / {isMonthly ? "month" : "year"}
                    </span>
                </div>

                <ul
                    role="list"
                    className="mt-10 space-y-4 flex-1"
                >
                    {plan.features.map((feature) => (
                        <li key={feature} className="flex gap-x-3 items-start">
                            <Check
                                className={cn(
                                    "h-4 w-4 shrink-0 mt-0.5",
                                    plan.isPopular ? "text-white" : "text-black"
                                )}
                            />
                            <span className={cn(
                                "text-sm font-medium",
                                plan.isPopular ? "text-zinc-300" : "text-zinc-600"
                            )}>{feature}</span>
                        </li>
                    ))}
                </ul>

                <div className="mt-10">
                    <Link
                        href={plan.href}
                        className={cn(
                            "w-full h-12 flex items-center justify-center rounded-full text-[10px] font-black uppercase tracking-widest transition-all active:scale-95",
                            plan.isPopular
                                ? "bg-white text-black hover:bg-zinc-200"
                                : "bg-black text-white hover:bg-zinc-900"
                        )}
                    >
                        {plan.buttonText}
                    </Link>
                </div>
            </div>
        </motion.div>
    );
}
