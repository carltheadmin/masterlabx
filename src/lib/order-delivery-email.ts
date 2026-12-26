import "server-only";
import { publicEnv } from "@/lib/env";

export type DeliveryLink = { label: string; url: string };

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);

type DeliveryEmailInput = {
  recipient: string;
  customerName: string;
  orderCode: string;
  productName: string;
  message: string;
  driveFolderUrl: string;
  additionalLinks: DeliveryLink[];
  deliveryId: string;
  generation: number;
};

function renderDeliveryHtml(input: DeliveryEmailInput) {
  const siteUrl = publicEnv.siteUrl.replace(/\/$/, "");
  const additionalLinks = input.additionalLinks.length
    ? `<h2 style="margin:24px 0 10px;color:#F5EBD0;font-size:17px">Additional links</h2><ul style="margin:0;padding-left:20px;color:#B7B1A5">${input.additionalLinks
        .map((link) => `<li style="margin:0 0 8px"><a href="${escapeHtml(link.url)}" style="color:#E8C66A">${escapeHtml(link.label)}</a></li>`)
        .join("")}</ul>`
    : "";
  const paragraphs = escapeHtml(input.message).replace(/\r?\n/g, "<br>");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Your FlowSkill order is ready</title></head><body style="margin:0;background:#0D0D0D;color:#F5EBD0;font-family:Arial,Helvetica,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:28px 12px;background:#0D0D0D"><tr><td align="center"><table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;border:1px solid #302C22;border-radius:18px;background:#121212;overflow:hidden"><tr><td align="center" style="padding:22px;background:#0D0D0D"><img src="${escapeHtml(siteUrl)}/brand/flowskill-wordmark.png" width="210" alt="FlowSkill" style="display:block;width:210px;max-width:75%;height:auto;border:0"></td></tr><tr><td style="padding:28px"><p style="margin:0 0 9px;color:#E8C66A;font-size:11px;font-weight:bold;letter-spacing:1.8px;text-transform:uppercase">Order ${escapeHtml(input.orderCode)}</p><h1 style="margin:0;color:#F5EBD0;font-size:26px;line-height:1.2">Your download is ready</h1><p style="margin:12px 0 0;color:#B7B1A5;font-size:14px;line-height:1.7">Hi ${escapeHtml(input.customerName || "there")}, your <strong style="color:#F5EBD0">${escapeHtml(input.productName)}</strong> delivery is ready.</p><div style="margin:22px 0;padding:17px;border:1px solid #302C22;border-radius:12px;background:#191814;color:#F5EBD0;font-size:14px;line-height:1.7">${paragraphs}</div><p style="margin:0 0 14px;color:#B7B1A5;font-size:13px">Your download folder:</p><p style="margin:0 0 20px"><a href="${escapeHtml(input.driveFolderUrl)}" style="display:inline-block;padding:13px 20px;border:1px solid #C9AA57;border-radius:9px;background:#B8943E;color:#0D0D0D;text-decoration:none;font-size:13px;font-weight:bold">OPEN GOOGLE DRIVE FOLDER</a></p>${additionalLinks}<p style="margin:24px 0 0;color:#898477;font-size:11px;line-height:1.6">You can revisit this delivery from My Orders in your FlowSkill account or your secure order-tracking link.</p></td></tr><tr><td align="center" style="padding:17px 22px;border-top:1px solid #302C22;color:#898477;font-size:11px">FlowSkill · <a href="${escapeHtml(siteUrl)}" style="color:#E8C66A;text-decoration:none">Visit FlowSkill</a></td></tr></table></td></tr></table></body></html>`;
}

export async function sendOrderDeliveryEmail(input: DeliveryEmailInput): Promise<{ emailId: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.PRODUCT_UPDATES_FROM;
  if (!apiKey || !from) {
    throw new Error("Email sending isn't configured. Check the existing server-only Resend settings (RESEND_API_KEY and PRODUCT_UPDATES_FROM).");
  }

  const textLinks = input.additionalLinks.map((link) => `${link.label}: ${link.url}`).join("\n");
  const text = [
    `Your FlowSkill order ${input.orderCode} is ready`,
    `Hi ${input.customerName || "there"},`,
    `${input.productName} delivery is ready.`,
    "",
    input.message,
    "",
    `Google Drive folder: ${input.driveFolderUrl}`,
    textLinks ? `\nAdditional links:\n${textLinks}` : "",
    "\nYou can revisit this delivery from My Orders in your FlowSkill account or secure order-tracking link.",
  ].join("\n");
  const idempotencyKey = `flowskill-delivery-${input.deliveryId}-${input.generation}`;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": idempotencyKey,
    },
    body: JSON.stringify({
      from,
      to: [input.recipient],
      subject: `Your FlowSkill order ${input.orderCode} is ready`,
      html: renderDeliveryHtml(input),
      text,
    }),
    signal: AbortSignal.timeout(15_000),
  });

  const payload = await response.json().catch(() => null) as { id?: string; message?: string } | null;
  if (!response.ok || !payload?.id) {
    throw new Error(payload?.message || `Email provider returned HTTP ${response.status}.`);
  }
  return { emailId: payload.id };
}
