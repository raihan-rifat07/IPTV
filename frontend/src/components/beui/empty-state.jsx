import { cn } from "./utils";
import { Button } from "./button";

/**
 * EmptyState — icon + title + body + action ported into beUI. The single
 * empty state for the playground, response pane, home no-result and
 * dashboard empty lists. Quiet chrome: muted icon, Fraunces title,
 * one action at most.
 */
export function EmptyState({ icon: Icon, title, children, actionLabel, onAction, className }) {
  return (
    <div className={cn("flex flex-col items-center gap-2 px-6 py-10 text-center", className)}>
      {Icon ? (
        <span className="grid size-11 place-items-center rounded-full border border-border bg-muted/40 text-muted-foreground">
          <Icon size={20} />
        </span>
      ) : null}
      <strong className="font-display text-lg font-semibold tracking-tight text-foreground">{title}</strong>
      {children ? <p className="max-w-sm text-sm leading-6 text-muted-foreground">{children}</p> : null}
      {actionLabel ? (
        <Button type="button" variant="secondary" onClick={onAction} className="mt-1">
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
export default EmptyState;
