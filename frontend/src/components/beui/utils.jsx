// Tiny class-name join (clsx-style, no tailwind-merge): strings, numbers,
// arrays and {class: boolean} objects. No new dependency.
export function cn(...inputs) {
  const out = [];
  const walk = (v) => {
    if (!v && v !== 0) return;
    if (typeof v === "string" || typeof v === "number") out.push(String(v));
    else if (Array.isArray(v)) v.forEach(walk);
    else if (typeof v === "object") {
      for (const k in v) if (Object.prototype.hasOwnProperty.call(v, k) && v[k]) out.push(k);
    }
  };
  inputs.forEach(walk);
  return out.join(" ");
}
export default cn;
