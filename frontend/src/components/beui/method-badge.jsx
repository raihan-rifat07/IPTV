import { useMemo, useState } from "react";
import { cn } from "./utils";
import { CopyButton } from "./copy-button";

/**
 * MethodBadge — HTTP method pill ported into beUI. beUI `AnimatedBadge`
 * statuses do not cover the 7 methods, so this is the single method
 * badge for the whole UI (playground tabs, sidebar rows, search
 * results, log table, stats). Olve tones: one ink/brown ramp with a
 * terracotta lead for GET; DELETE is a toned-down brick, not Faro red.
 */
const METHOD_STYLES = {
  GET: { color: "#21170F", bg: "rgba(200,143,111,0.22)", border: "rgba(200,143,111,0.55)" },
  POST: { color: "#F6F1EC", bg: "#3A6B4F", border: "transparent" },
  PUT: { color: "#21170F", bg: "rgba(113,88,73,0.25)", border: "rgba(113,88,73,0.5)" },
  PATCH: { color: "#21170F", bg: "rgba(196,154,90,0.3)", border: "rgba(196,154,90,0.55)" },
  DELETE: { color: "#F6F1EC", bg: "#A6503C", border: "transparent" },
  HEAD: { color: "#21170F", bg: "rgba(33,23,15,0.08)", border: "rgba(33,23,15,0.25)" },
  OPTIONS: { color: "#21170F", bg: "rgba(33,23,15,0.08)", border: "rgba(33,23,15,0.25)" },
};

export function MethodBadge({ method, m, tiny, className }) {
  const raw = String(method ?? m ?? "GET").toUpperCase();
  const label = raw === "DELETE" ? "DEL" : raw;
  const s = METHOD_STYLES[raw] || METHOD_STYLES.GET;
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md font-mono font-semibold",
        tiny ? "px-1.5 py-0.5 text-[10px] leading-none" : "min-w-11 px-2 py-1 text-[11px] leading-none",
        className
      )}
      style={{ color: s.color, background: s.bg, border: `1px solid ${s.border}` }}
    >
      {label}
    </span>
  );
}
export default MethodBadge;
