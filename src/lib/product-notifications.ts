import "server-only";
import { createHash } from "node:crypto";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { publicEnv } from "@/lib/env";
import { bannerUrl, formatMoney } from "@/lib/format";

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

type ProductSnapshot = {
  name: string;
  short_desc: string;
  slug: string;
  banner_path: string | null;
  is_free: boolean;
  price_php: number | null;
  price_usd: number | null;
};

type EmailProduct = ProductSnapshot & { price_label: string; image_url: string | null };

type QueuedDelivery = {
  delivery_id: string;
  campaign_id: string;
  recipient_email: string;
  unsubscribe_token: string;
  product_snapshot: ProductSnapshot;
  attempts: number;
};

function renderProductEmail(product: EmailProduct, productUrl: string, unsubscribeUrl: string, siteUrl: string) {
  const name = escapeHtml(product.name);
  const description = escapeHtml(product.short_desc);
  const price = escapeHtml(product.price_label);
  const logoUrl = `${siteUrl}/brand/flowskill-wordmark.png`;
  const image = product.image_url
    ? `<img src="${escapeHtml(product.image_url)}" alt="${name}" width="560" style="display:block;width:100%;max-width:560px;height:auto;border:0;border-radius:12px 12px 0 0">`
    : "";
  return `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><title>New Product Available at FlowSkill!</title></head><body style="margin:0;background:#0D0D0D;color:#F5F1E8;font-family:Arial,Helvetica,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#0D0D0D;padding:28px 12px"><tr><td align="center"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background:#121212;border:1px solid #302C22;border-radius:18px;overflow:hidden"><tr><td style="padding:22px 28px;background:#0D0D0D;text-align:center"><img src="${escapeHtml(logoUrl)}" alt="FlowSkill" width="220" style="display:block;width:220px;max-width:75%;height:auto;margin:0 auto"></td></tr><tr><td style="padding:30px 28px 10px"><p style="margin:0 0 10px;color:#E4C66E;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase">Just added to FlowSkill</p><h1 style="margin:0;color:#F5F1E8;font-size:30px;line-height:1.2;letter-spacing:-.5px">Something New Just Arrived.</h1><p style="margin:14px 0 22px;color:#B7B1A5;font-size:15px;line-height:1.65">We've just added a new product to FlowSkill! Explore our latest digital resource and discover how it can help you create, learn, and work smarter.</p></td></tr><tr><td style="padding:0 28px">${image}<div style="padding:21px;background:#191814;border:1px solid #302C22;${product.image_url ? "border-top:0;border-radius:0 0 12px 12px" : "border-radius:12px"}"><h2 style="margin:0 0 8px;color:#F5F1E8;font-size:22px;line-height:1.3">${name}</h2><p style="margin:0;color:#B7B1A5;font-size:14px;line-height:1.6">${description}</p><p style="margin:14px 0 0;color:#E4C66E;font-size:15px;font-weight:bold">${price}</p></div></td></tr><tr><td align="center" style="padding:26px 28px 32px"><a href="${escapeHtml(productUrl)}" style="display:inline-block;padding:14px 24px;background:#B8943E;border:1px solid #C9AA57;border-radius:9px;color:#0D0D0D;text-decoration:none;font-size:13px;font-weight:bold;letter-spacing:.6px">EXPLORE PRODUCT</a></td></tr><tr><td style="padding:20px 28px;background:#121212;text-align:center"><p style="margin:0 0 9px;color:#F5F1E8;font-size:12px;line-height:1.6">You're receiving this email because you subscribed to FlowSkill product updates.</p><a href="${escapeHtml(unsubscribeUrl)}" style="color:#E4C66E;font-size:12px;text-decoration:underline">Unsubscribe anytime</a><p style="margin:12px 0 0;color:#898477;font-size:11px">FlowSkill · <a href="${escapeHtml(siteUrl)}" style="color:#B7B1A5">Visit our store</a></p></td></tr></table></td></tr></table></body></html>`;
}

/** Process a bounded batch from the durable database outbox. */
export async function processProductNotificationQueue(limit = 20, campaignId?: string): Promise<{ sent: number; failed: number }> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.rpc("claim_product_notification_deliveries", {
    p_limit: Math.max(1, Math.min(limit, 100)),
    p_campaign_id: campaignId ?? null,
  });
  if (error) throw new Error(`Could not claim product-update emails: ${error.message}`);
  let sent = 0;
  let failed = 0;
  const siteUrl = publicEnv.siteUrl.replace(/\/$/, "");
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.PRODUCT_UPDATES_FROM;

  const deliverOne = async (delivery: QueuedDelivery) => {
    let success = false;
    let errorMessage = "";
    try {
      if (!apiKey || !from) throw new Error("Product email sending is not configured (RESEND_API_KEY and PRODUCT_UPDATES_FROM are required).");
      const snapshot = delivery.product_snapshot;
      const product: EmailProduct = {
        ...snapshot,
        price_label: snapshot.is_free ? "Free" : snapshot.price_php !== null ? formatMoney(snapshot.price_php, "PHP") : formatMoney(snapshot.price_usd, "USD"),
        image_url: bannerUrl(snapshot.banner_path),
      };
      const productUrl = `${siteUrl}/product/${encodeURIComponent(product.slug)}`;
      const unsubscribeUrl = `${siteUrl}/unsubscribe?token=${encodeURIComponent(delivery.unsubscribe_token)}`;
      const idempotencyKey = `kithaus-product-${delivery.campaign_id}-${createHash("sha256").update(delivery.recipient_email).digest("hex").slice(0, 32)}`;
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify({
          from,
          to: [delivery.recipient_email],
          subject: "New Product Available at FlowSkill!",
          html: renderProductEmail(product, productUrl, unsubscribeUrl, siteUrl),
          text: `Something New Just Arrived.\n\n${product.name}\n${product.short_desc}\n${product.price_label}\n\nExplore Product: ${productUrl}\n\nYou're receiving this email because you subscribed to FlowSkill product updates. Unsubscribe anytime: ${unsubscribeUrl}`,
          headers: { "List-Unsubscribe": `<${unsubscribeUrl}>` },
        }),
        signal: AbortSignal.timeout(7000),
      });
      if (!response.ok) {
        const message = (await response.text()).slice(0, 350);
        throw new Error(`Email provider returned ${response.status}: ${message}`);
      }
      success = true;
    } catch (cause) {
      errorMessage = cause instanceof Error ? cause.message : "Unknown email delivery error.";
    }
    const { error: finishError } = await admin.rpc("finish_product_notification_delivery", {
      p_delivery_id: delivery.delivery_id,
      p_success: success,
      p_error: errorMessage || null,
    });
    if (finishError) console.error("[product-updates] Could not record delivery result:", finishError.message);
    return success;
  };

  const deliveries = (data ?? []) as QueuedDelivery[];
  // Small concurrent batches keep bulk mail bounded by serverless execution
  // time while the outbox remains durable for the next scheduled run.
  for (let offset = 0; offset < deliveries.length; offset += 5) {
    const results = await Promise.all(deliveries.slice(offset, offset + 5).map(deliverOne));
    sent += results.filter(Boolean).length;
    failed += results.filter((result) => !result).length;
  }
  return { sent, failed };
}
