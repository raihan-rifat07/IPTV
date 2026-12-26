import { animate, isDragActive, motion, useMotionValue, useReducedMotion } from "framer-motion";
import { createContext, useContext, useEffect, useRef } from "react";
import { SPRING_PRESS } from "./ease";
import { cn } from "./utils";
const CardSizeContext = createContext("default");
const VARIANT_CLASS = {
  outlined: "border-border bg-background",
  muted: "border-transparent bg-muted"
};

// Each part pads itself on the inline axis, so a part can be left out without
// the others losing their edges. The root owns the block padding and the gap.
const ROOT_SIZE_CLASS = {
  default: "gap-6 py-6",
  compact: "gap-4 py-4"
};
const INSET_CLASS = {
  default: "px-6",
  compact: "px-4"
};

/**
 * Spread onto the one control that owns a card (a Checkbox or RadioGroupItem
 * root, or a link or button) to stretch its hit area over the whole card. Any
 * other interactive element inside that card needs `relative z-10` to stay on top.
 */
export const CARD_TARGET_CLASS = "after:absolute after:inset-0";
export function Card({
  variant = "outlined",
  size = "default",
  interactive = false,
  selected = false,
  className,
  children,
  style,
  onPointerDown,
  ...props
}) {
  const reduce = useReducedMotion();
  // The press is driven by hand: whileTap would make motion give the card
  // tabIndex 0, an unnamed tab stop ahead of the control that owns the card.
  const scale = useMotionValue(1);
  const releaseRef = useRef(null);

  // Turning `interactive` off or unmounting mid-press settles the card.
  useEffect(() => {
    if (!interactive) return;
    return () => releaseRef.current?.();
  }, [interactive]);
  const press = event => {
    onPointerDown?.(event);
    if (!interactive || reduce || releaseRef.current) return;
    if (!event.isPrimary || event.button !== 0 || isDragActive()) return;

    // Capture phase, as motion's own press does, so a descendant that stops
    // pointerup propagation cannot leave the card pressed.
    const options = {
      capture: true
    };
    const release = () => {
      window.removeEventListener("pointerup", release, options);
      window.removeEventListener("pointercancel", release, options);
      window.removeEventListener("pointermove", releaseOnDrag);
      releaseRef.current = null;
      animate(scale, 1, SPRING_PRESS);
    };
    // A drag that starts from the card (a sheet or swipeable row around it)
    // takes over the gesture, so the press ends there. Bubble phase: motion's
    // pan session sets the drag lock in its own window pointermove, registered
    // before this one, so the move that starts the drag already reads it.
    const releaseOnDrag = () => {
      if (isDragActive()) release();
    };
    window.addEventListener("pointerup", release, options);
    window.addEventListener("pointercancel", release, options);
    window.addEventListener("pointermove", releaseOnDrag);
    releaseRef.current = release;
    animate(scale, 0.985, SPRING_PRESS);
  };
  return <CardSizeContext.Provider value={size}>
      <motion.div {...props} onPointerDown={press}
    // Only an interactive card carries the scale, so a plain one keeps
    // any transform the caller gives it.
    style={interactive ? {
      ...style,
      scale
    } : style} data-slot="card" data-selected={selected || undefined} className={cn("relative flex flex-col rounded-2xl border text-card-foreground", "transition-[border-color,box-shadow,background-color] duration-200", VARIANT_CLASS[variant], ROOT_SIZE_CLASS[size], interactive && "cursor-pointer hover:border-border-strong has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-foreground", selected && "border-primary shadow-[0_0_0_1px_var(--primary)] hover:border-primary", className)}>
        {children}
      </motion.div>
    </CardSizeContext.Provider>;
}
/** Title and description, with an optional CardAction pinned to the top right. */
export function CardHeader({
  className,
  ...props
}) {
  const size = useContext(CardSizeContext);
  return <div {...props} data-slot="card-header" className={cn("grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5", "has-data-[slot=card-action]:grid-cols-[1fr_auto]", INSET_CLASS[size], className)} />;
}
export function CardTitle({
  as: Tag = "div",
  className,
  ...props
}) {
  return <Tag {...props} data-slot="card-title" className={cn("text-base leading-snug font-medium text-foreground", className)} />;
}
export function CardDescription({
  className,
  ...props
}) {
  return <p {...props} data-slot="card-description" className={cn("text-sm leading-relaxed text-muted-foreground", className)} />;
}
/** Sits beside the title and description inside CardHeader. */
export function CardAction({
  className,
  ...props
}) {
  return (
    // Flex, not block: an inline-flex control (Checkbox, Radio) would
    // otherwise sit on a text baseline that moves when its mark appears.
    <div {...props} data-slot="card-action" className={cn("col-start-2 row-span-2 row-start-1 flex items-center self-start justify-self-end", className)} />
  );
}
export function CardContent({
  className,
  ...props
}) {
  const size = useContext(CardSizeContext);
  return <div {...props} data-slot="card-content" className={cn("text-sm", INSET_CLASS[size], className)} />;
}
export function CardFooter({
  className,
  ...props
}) {
  const size = useContext(CardSizeContext);
  return <div {...props} data-slot="card-footer" className={cn("flex items-center gap-2", INSET_CLASS[size], className)} />;
}
