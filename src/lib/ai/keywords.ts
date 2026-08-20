export function includesAny(haystack: string, needles: string[]): boolean {
  const h = haystack.toLowerCase();
  return needles.some((n) => h.includes(n));
}

export function extractCharLimit(text: string): number | undefined {
  const match = text.match(/(\d{1,3})\s*(character|char)/i);
  if (match) return parseInt(match[1], 10);
  return undefined;
}

export function pickFocusArea(text: string): string {
  const t = text.toLowerCase();
  if (includesAny(t, ["checkout", "payment", "place order", "pay now"])) return "checkout";
  if (includesAny(t, ["delivery", "postcode", "zip code", "shipping", "slot"])) return "delivery";
  if (includesAny(t, ["basket", "cart", "minimum order"])) return "basket";
  if (includesAny(t, ["search", "filter", "browse", "discovery", "product page", "product list"]))
    return "discovery";
  if (includesAny(t, ["onboarding", "sign up", "signup", "welcome", "first-run", "first run"]))
    return "onboarding";
  if (includesAny(t, ["settings", "account", "profile"])) return "settings";
  if (includesAny(t, ["trust", "producer", "confidence", "review", "freshness"])) return "trust";
  if (includesAny(t, ["dashboard", "overview", "home"])) return "dashboard";
  return "general";
}

export function pickElementType(text: string): string {
  const t = text.toLowerCase();
  const map: [string, string][] = [
    ["button", "button"],
    ["heading", "heading"],
    ["tooltip", "tooltip"],
    ["onboarding", "onboarding step"],
    ["form field", "form field"],
    ["field", "form field"],
    ["validation", "validation message"],
    ["empty state", "empty state"],
    ["error", "error state"],
    ["confirmation", "confirmation screen"],
    ["modal", "modal"],
    ["notification", "notification"],
    ["pricing", "pricing block"],
    ["settings description", "settings description"],
    ["label", "label"],
  ];
  for (const [needle, value] of map) {
    if (t.includes(needle)) return value;
  }
  return "general copy";
}
