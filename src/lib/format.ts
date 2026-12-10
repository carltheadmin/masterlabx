export function formatMoney(amount: number | null | undefined, currency: "PHP" | "USD" = "PHP"): string {
  if (amount === null || amount === undefined || Number.isNaN(Number(amount))) return "—";
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency,
    minimumFractionDigits: Number.isInteger(Number(amount)) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(Number(amount));
}

export function productPriceLabel(
  product: { is_free: boolean; price_php: number | null; price_usd: number },
  locale: "en" | "fil",
  freeLabel: string
): string {
  if (product.is_free) return freeLabel;
  if (product.price_php !== null && product.price_php !== undefined) return formatMoney(product.price_php, "PHP");
  return formatMoney(product.price_usd, "USD");
}

export function formatDate(value: string | null | undefined, locale: "en" | "fil" = "en"): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale === "fil" ? "fil-PH" : "en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function formatDateTime(value: string | null | undefined, locale: "en" | "fil" = "en"): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale === "fil" ? "fil-PH" : "en-PH", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes < 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, index);
  return `${value.toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

/**
 * Public URL for an uploaded sample video. It lives in the public `banners`
 * bucket, so no signing is required and the browser can stream it with range
 * requests (which is what makes seeking work in the native player).
 */
export function sampleVideoUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  const base = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").replace(/\/$/, "");
  if (!base) return null;
  return `${base}/storage/v1/object/public/banners/${path}`;
}

/** True when the value points at a file the browser can play inline. */
export function isDirectVideoUrl(raw: string | null | undefined): boolean {
  if (!raw) return false;
  return /\.(mp4|webm|mov|m4v)(\?|#|$)/i.test(raw);
}

/** Accepts YouTube/Vimeo links and direct mp4/webm files. */
export function isValidSampleVideoUrl(raw: string): boolean {
  if (!raw) return true;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return false;
  }
  if (url.protocol !== "https:") return false;
  const host = url.hostname.replace(/^www\./, "");
  const allowed = ["youtube.com", "youtu.be", "m.youtube.com", "vimeo.com", "player.vimeo.com"];
  if (allowed.includes(host)) return true;
  return /\.(mp4|webm)$/i.test(url.pathname);
}

export function toYouTubeEmbed(raw: string): string | null {
  try {
    const url = new URL(raw);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      const id = url.pathname.split("/")[1];
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host.endsWith("youtube.com")) {
      const id = url.searchParams.get("v") || (url.pathname.startsWith("/embed/") ? url.pathname.split("/")[2] : url.pathname.startsWith("/shorts/") ? url.pathname.split("/")[2] : null);
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host.endsWith("vimeo.com")) {
      const id = url.pathname.split("/").filter(Boolean)[0];
      return id ? `https://player.vimeo.com/video/${id}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

export function orderStatusTone(status: string): "warn" | "danger" | "info" | "success" | "neutral" {
  switch (status) {
    case "pending":
      return "warn";
    case "receipt_submitted":
      return "info";
    case "rejected":
      return "danger";
    case "verified":
      return "info";
    case "delivered":
      return "success";
    default:
      return "neutral";
  }
}

export function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return email;
  const visible = user.slice(0, 2);
  return `${visible}${"*".repeat(Math.max(user.length - 2, 2))}@${domain}`;
}

export function bannerUrl(path: string | null | undefined, base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ""): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("/")) return path;
  const root = base.replace(/\/$/, "");
  if (!root) return null;
  return `${root}/storage/v1/object/public/banners/${path}`;
}
