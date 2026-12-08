import { motion, useReducedMotion } from "framer-motion";

/** A pink yarn thread that crosses the screen between sections. */
export function ThreadDivider({ flip = false }: { flip?: boolean }) {
  const reduced = useReducedMotion();
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative h-16 w-full overflow-hidden md:h-20"
    >
      <svg
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        style={flip ? { transform: "scaleX(-1)" } : undefined}
      >
        <motion.path
          d="M-20 50 C 180 5, 330 80, 520 40 S 860 0, 1010 46 S 1300 78, 1460 24"
          fill="none"
          stroke="var(--blush)"
          strokeWidth="1"
          strokeLinecap="round"
          initial={reduced ? false : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 1.4, ease: "easeInOut" }}
        />
        <path
          d="M-20 56 C 180 11, 330 86, 520 46 S 860 6, 1010 52 S 1300 84, 1460 30"
          fill="none"
          stroke="var(--terracotta)"
          strokeOpacity=".25"
          strokeWidth="0.7"
          strokeDasharray="6 8"
        />
      </svg>
    </div>
  );
}
