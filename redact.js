// Runs locally, deterministic, before any cloud request.
export function redact(text) {
  const n = {};
  const tag = (k) => `[${k}_${(n[k] = (n[k] || 0) + 1)}]`;
  return text
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, () => tag("EMAIL"))
    .replace(/\b(?:\d[ -]?){13,16}\b/g, () => tag("CARD"))
    .replace(/(?:\+?234[\s-]?|0)[789]\d{2}[\s-]?\d{3}[\s-]?\d{4}\b/g, () => tag("PHONE"))
    .replace(/\+?\d[\d\s-]{8,}\d/g, () => tag("NUMBER"))
    .replace(/\b(my name is|i am|i'm|this is)\s+([A-Z][a-z]+(?:\s[A-Z][a-z]+)?)/gi, (_, a) => `${a} ${tag("NAME")}`);
}
