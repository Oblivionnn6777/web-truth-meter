import { useMotionValue, useReducedMotion, useSpring, motion } from "framer-motion";
import type { PointerEvent, ReactNode } from "react";

export function KineticText({ text }: { text: string }) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <span aria-hidden="true" className="inline-block">
      {Array.from(text).map((character, index) => (
        <motion.span
          key={`${character}-${index}`}
          className="inline-block"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16, rotateX: -24 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={
            prefersReducedMotion
              ? { duration: 0 }
              : { type: "spring", stiffness: 190, damping: 22, delay: Math.min(index * 0.025, 0.35) }
          }
        >
          {character === " " ? "\u00a0" : character}
        </motion.span>
      ))}
    </span>
  );
}

export function Magnetic({ children, className = "inline-flex", strength = 7 }: {
  children: ReactNode;
  className?: string;
  strength?: number;
}) {
  const prefersReducedMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 300, damping: 22, mass: 0.35 });
  const springY = useSpring(y, { stiffness: 300, damping: 22, mass: 0.35 });

  const handlePointerMove = (event: PointerEvent<HTMLSpanElement>) => {
    if (prefersReducedMotion || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    x.set(((event.clientX - bounds.left) / bounds.width - 0.5) * strength);
    y.set(((event.clientY - bounds.top) / bounds.height - 0.5) * strength);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.span
      className={className}
      style={{ x: springX, y: springY }}
      onPointerMove={handlePointerMove}
      onPointerLeave={reset}
    >
      {children}
    </motion.span>
  );
}