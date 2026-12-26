import { useReducedMotion } from "framer-motion";
import { cn } from "./utils";

/**
 * Skeleton — loading blocks ported into beUI (only `table/skeleton-rows`
 * existed). Flat warm surface, no shimmer sweep, no glow; the pulse is
 * a calm opacity change and is dropped entirely under reduced motion.
 */
export function Skeleton({ className, width, height, circle, lines, lineClassName }) {
  const reduce = useReducedMotion();
  if (lines) {
    return (
      <div className={cn("flex flex-col gap-2", className)} aria-hidden="true">
        {Array.from({ length: lines }).map((_, i) => (
          <span
            key={i}
            style={{ width: i === lines - 1 ? "62%" : "100%" }}
            className={cn(
              "block h-3.5 rounded-md bg-foreground/10",
              !reduce && "animate-pulse",
              lineClassName
            )}
          />
        ))}
      </div>
    );
  }
  return (
    <span
      aria-hidden="true"
      style={{ width, height }}
      className={cn(
        "block rounded-lg bg-foreground/10",
        circle && "rounded-full",
        !reduce && "animate-pulse",
        className
      )}
    />
  );
}
export default Skeleton;
