const legacyBonusClaim = /\b(masterprompts?|bonuses?|bonus(?:\s+\w+)?|video guides?|full video guides?|guides?)\b/i;

/** Drop legacy bonus/download claims from stored product copy without altering other catalog fields. */
export function cleanProductCopy(value: string): string {
  return value
    .split(/(?<=[.!?])\s+|\n+/)
    .map((part) => part.trim())
    .filter((part) => part && !legacyBonusClaim.test(part))
    .join(" ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();
}

export function cleanProductCopyList(values: string[]): string[] {
  return values.map(cleanProductCopy).filter(Boolean);
}

export function cleanLegacyCopyValue<T>(value: T): T {
  if (typeof value === "string") return cleanProductCopy(value) as T;
  if (Array.isArray(value)) return value.map((item) => cleanLegacyCopyValue(item)).filter((item) => typeof item !== "string" || item.length > 0) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, cleanLegacyCopyValue(item)])) as T;
  }
  return value;
}
