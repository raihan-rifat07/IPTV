import { cn } from "./utils";

/**
 * CardDeco — the corner decoration variant for beUI Card, ported into
 * beUI so the old local `CardDeco` has one home. Four hairline corner
 * ticks in the olve accent, quiet by default; `variant="plain"` renders
 * nothing (the deco is dropped, not hand-rolled elsewhere).
 */
export function CardDeco({ variant = "ticks", className }) {
  if (variant === "plain") return null;
  return (
    <span aria-hidden="true" className={cn("pointer-events-none absolute inset-0", className)}>
      <i className="absolute left-2 top-2 h-3 w-3 border-l-[1.5px] border-t-[1.5px] border-[var(--accent)]/60" />
      <i className="absolute right-2 top-2 h-3 w-3 border-r-[1.5px] border-t-[1.5px] border-[var(--accent)]/60" />
      <i className="absolute bottom-2 left-2 h-3 w-3 border-b-[1.5px] border-l-[1.5px] border-[var(--accent)]/60" />
      <i className="absolute bottom-2 right-2 h-3 w-3 border-b-[1.5px] border-r-[1.5px] border-[var(--accent)]/60" />
    </span>
  );
}
export default CardDeco;
