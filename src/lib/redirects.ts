/** Only allow internal, non-protocol-relative redirects. */
export function safeNextPath(raw: unknown, fallback = "/account"): string {
  if (typeof raw !== "string") return fallback;
  const value = raw.trim();
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return fallback;
  if (!/^\/[a-zA-Z0-9\-._~!$&'()*+,;=:@%/?#[\]]*$/.test(value)) return fallback;
  if (value.startsWith("/login") || value.startsWith("/auth/")) return fallback;
  return value.slice(0, 300);
}

export function checkoutPath(productId: string) {
  return `/checkout/${productId}`;
}
