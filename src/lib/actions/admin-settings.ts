"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, logAudit } from "@/lib/auth";
import { writeSetting, sanitizePlanText, getSiteContent } from "@/lib/settings";
import { defaultContent, defaultEmailSettings, defaultGeneralSettings, defaultPaymentSettings } from "@/content/defaults";
import { paymentMethodSchema, fieldErrors } from "@/lib/validation";
import type { Bilingual } from "@/lib/i18n";
import type { FormState } from "@/lib/actions/auth";
import type { PaymentMethodSetting, SiteContent } from "@/lib/types";

function value(formData: FormData, key: string, max = 2000) {
  return sanitizePlanText(formData.get(key) ?? "", max);
}

function bilingual(formData: FormData, base: string, max = 2000): Bilingual {
  return {
    en: sanitizePlanText(formData.get(`${base}En`) ?? "", max),
    fil: sanitizePlanText(formData.get(`${base}Fil`) ?? "", max),
  };
}

function numbers(formData: FormData, key: string, fallback: number, min = 1, max = 12) {
  const parsed = Number(formData.get(key));
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(Math.max(Math.round(parsed), min), max);
}

export async function saveContentAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: "Admin access is required." };

  try {
    const section = String(formData.get("section") ?? "");

    if (section === "homepage") {
      const current = await getSiteContent();
      const updated: SiteContent = {
        ...current,
        announcement: bilingual(formData, "announcement", 300),
        hero: {
          ...current.hero,
          eyebrow: bilingual(formData, "heroEyebrow", 120),
          titleTop: bilingual(formData, "heroTitleTop", 160),
          titleHighlight: bilingual(formData, "heroTitleHighlight", 160),
          description: bilingual(formData, "heroDescription", 800),
          primaryLabel: bilingual(formData, "heroPrimary", 60),
          secondaryLabel: bilingual(formData, "heroSecondary", 60),
          includedTitle: bilingual(formData, "heroIncludedTitle", 120),
        },
        featured: {
          ...current.featured,
          eyebrow: bilingual(formData, "featuredEyebrow", 80),
          title: bilingual(formData, "featuredTitle", 160),
          description: bilingual(formData, "featuredDescription", 400),
        },
        latest: {
          ...current.latest,
          enabled: formData.get("latestEnabled") === "on",
          eyebrow: bilingual(formData, "latestEyebrow", 80),
          title: bilingual(formData, "latestTitle", 160),
          description: bilingual(formData, "latestDescription", 400),
          limit: numbers(formData, "latestLimit", 3),
        },
        footer: { description: bilingual(formData, "footerDescription", 400) },
      };
      await writeSetting("content", updated);
    } else if (section === "how-it-works") {
      const steps = defaultContent.howItWorks.steps.map((step, index) => ({
        title: bilingual(formData, `step${index}Title`, 120),
        body: bilingual(formData, `step${index}Body`, 500),
      }));
      const why = defaultContent.why.items.map((item, index) => ({
        title: bilingual(formData, `why${index}Title`, 120),
        body: bilingual(formData, `why${index}Body`, 400),
      }));
      const current = await getSiteContent();
      const updated: SiteContent = {
        ...current,
        howItWorks: {
          eyebrow: bilingual(formData, "howEyebrow", 80),
          title: bilingual(formData, "howTitle", 160),
          description: bilingual(formData, "howDescription", 500),
          steps,
        },
        why: {
          eyebrow: bilingual(formData, "whyEyebrow", 80),
          title: bilingual(formData, "whyTitle", 160),
          description: bilingual(formData, "whyDescription", 400),
          items: why,
        },
        bonuses: {
          eyebrow: bilingual(formData, "bonusEyebrow", 80),
          title: bilingual(formData, "bonusTitle", 160),
          description: bilingual(formData, "bonusDescription", 500),
          items: defaultContent.bonuses.items.map((item, index) => ({
            number: item.number,
            title: bilingual(formData, `bonus${index}Title`, 120),
            body: bilingual(formData, `bonus${index}Body`, 500),
          })),
        },
      };
      await writeSetting("content", updated);
    } else if (section === "trust") {
      const ratingMode = formData.get("ratingMode") === "confirmed" ? "confirmed" : "hidden";
      const current = await getSiteContent();
      const updated: SiteContent = {
        ...current,
        trust: {
          ordersValue: value(formData, "ordersValue", 40) || defaultContent.trust.ordersValue,
          ordersLabel: bilingual(formData, "ordersLabel", 120),
          ratingMode,
          ratingValue: value(formData, "ratingValue", 10),
          ratingLabel: bilingual(formData, "ratingLabel", 120),
          reviewCount: value(formData, "reviewCount", 20),
          reviewCountLabel: bilingual(formData, "reviewCountLabel", 120),
          verificationValue: value(formData, "verificationValue", 40),
          verificationLabel: bilingual(formData, "verificationLabel", 120),
          filesValue: value(formData, "filesValue", 40),
          filesLabel: bilingual(formData, "filesLabel", 120),
          note: bilingual(formData, "trustNote", 600),
        },
      };
      await writeSetting("content", updated);
    } else if (section === "contact") {
      const current = await getSiteContent();
      const updated: SiteContent = {
        ...current,
        contact: {
          eyebrow: bilingual(formData, "contactEyebrow", 80),
          title: bilingual(formData, "contactTitle", 160),
          description: bilingual(formData, "contactDescription", 500),
          responseNote: bilingual(formData, "contactNote", 400),
        },
        contactPage: {
          title: bilingual(formData, "contactPageTitle", 160),
          description: bilingual(formData, "contactPageDescription", 500),
          discordBody: bilingual(formData, "contactDiscordBody", 400),
          emailBody: bilingual(formData, "contactEmailBody", 400),
        },
      };
      await writeSetting("content", updated);
    } else if (section === "legal") {
      const current = await getSiteContent();
      const updated: SiteContent = {
        ...current,
        legal: {
          businessName: value(formData, "businessName", 160) || defaultContent.legal.businessName,
          registeredAddress: value(formData, "registeredAddress", 240) || defaultContent.legal.registeredAddress,
          jurisdiction: value(formData, "jurisdiction", 120) || defaultContent.legal.jurisdiction,
          effectiveDate: /^\d{4}-\d{2}-\d{2}$/.test(value(formData, "effectiveDate", 10)) ? value(formData, "effectiveDate", 10) : defaultContent.legal.effectiveDate,
          refundWindowNote: value(formData, "refundWindowNote", 240) || defaultContent.legal.refundWindowNote,
        },
      };
      await writeSetting("content", updated);
    } else {
      return { ok: false, message: "Unknown content section." };
    }

    await logAudit({ actorId: auth.context.user.id, actorEmail: auth.context.user.email, action: "content.updated", entity: "settings", entityId: section });
    for (const path of ["/", "/how-it-works", "/contact", "/faq", "/legal/terms", "/legal/privacy", "/legal/refund", "/legal/license", "/admin/content"]) {
      revalidatePath(path);
    }
    return { ok: true, message: "Content saved and published." };
  } catch {
    return { ok: false, message: "The content could not be saved. Please try again." };
  }
}

export async function savePaymentsAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: "Admin access is required." };

  const ids = ["gcash", "maya", "gotyme", "wise", "paypal"] as const;
  const methods: PaymentMethodSetting[] = [];
  for (const id of ids) {
    const base = defaultPaymentSettings.methods.find((method) => method.id === id)!;
    const parsed = paymentMethodSchema.safeParse({
      id,
      label: formData.get(`${id}_label`),
      region: formData.get(`${id}_region`),
      enabled: formData.get(`${id}_enabled`) === "on" ? "true" : "false",
      accountName: formData.get(`${id}_accountName`) ?? "",
      accountNumber: formData.get(`${id}_accountNumber`) ?? "",
      bankName: formData.get(`${id}_bankName`) ?? "",
      qrPath: formData.get(`${id}_qrPath`) ?? "",
      instructionsEn: formData.get(`${id}_instructionsEn`) ?? "",
      instructionsFil: formData.get(`${id}_instructionsFil`) ?? "",
      noteEn: formData.get(`${id}_noteEn`) ?? "",
      noteFil: formData.get(`${id}_noteFil`) ?? "",
    });
    if (!parsed.success) {
      return { ok: false, message: `Check the ${base.label} fields.`, errors: fieldErrors(parsed.error) };
    }
    const method = parsed.data;
    if (method.enabled === "true") {
      if (!method.accountName.trim() || (!method.accountNumber.trim() && !method.qrPath.trim())) {
        return { ok: false, message: `${method.label} cannot be enabled without an account name and an account number or QR image.` };
      }
      if (method.qrPath && !(method.qrPath.startsWith("/payments/") || method.qrPath.startsWith("https://"))) {
        return { ok: false, message: `${method.label}: QR path must start with /payments/ or https://` };
      }
    }
    methods.push({
      id: id as PaymentMethodSetting["id"],
      label: method.label,
      region: method.region,
      enabled: method.enabled === "true",
      accountName: method.accountName,
      accountNumber: method.accountNumber,
      bankName: method.bankName,
      qrPath: method.qrPath,
      instructions: { en: method.instructionsEn, fil: method.instructionsFil },
      note: { en: method.noteEn, fil: method.noteFil },
    });
  }

  await writeSetting("payments", { methods });
  await logAudit({ actorId: auth.context.user.id, actorEmail: auth.context.user.email, action: "settings.payments_updated", entity: "settings", entityId: "payments" });
  revalidatePath("/admin/payments");
  revalidatePath("/how-it-works");
  return { ok: true, message: "Payment settings saved. Only enabled methods appear at checkout." };
}

export async function saveEmailSettingsAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: "Admin access is required." };

  const senderEmail = value(formData, "supportEmail", 160);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail)) return { ok: false, message: "Enter a valid support email address." };

  await writeSetting("email", {
    senderName: value(formData, "senderName", 120) || defaultEmailSettings.senderName,
    supportEmail: senderEmail,
    adminNotificationEmail: value(formData, "adminNotificationEmail", 160) || senderEmail,
    signature: value(formData, "signature", 200) || defaultEmailSettings.signature,
    verificationEnabled: formData.get("verificationEnabled") === "on",
    resetEnabled: formData.get("resetEnabled") === "on",
    securityNoticesEnabled: formData.get("securityNoticesEnabled") === "on",
    deliveryTemplate: bilingual(formData, "deliveryTemplate", 2000),
  });
  await logAudit({ actorId: auth.context.user.id, actorEmail: auth.context.user.email, action: "settings.email_updated", entity: "settings", entityId: "email" });
  revalidatePath("/admin/email");
  return { ok: true, message: "Email settings saved. Manual Gmail delivery remains your responsibility." };
}

export async function saveGeneralSettingsAction(_prev: FormState | undefined, formData: FormData): Promise<FormState> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, message: "Admin access is required." };

  const storeName = value(formData, "storeName", 80);
  const supportEmail = value(formData, "supportEmail", 160);
  const discordUrl = value(formData, "discordUrl", 200);
  if (storeName.length < 2) return { ok: false, message: "Enter the store name." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supportEmail)) return { ok: false, message: "Enter a valid support email." };
  if (discordUrl && !discordUrl.startsWith("https://discord.gg/") && !discordUrl.startsWith("https://discord.com/")) {
    return { ok: false, message: "Enter a valid Discord invite URL." };
  }

  await writeSetting("general", {
    ...defaultGeneralSettings,
    storeName,
    supportEmail,
    discordUrl,
    maintenanceNote: bilingual(formData, "maintenanceNote", 400),
  });
  await logAudit({ actorId: auth.context.user.id, actorEmail: auth.context.user.email, action: "settings.general_updated", entity: "settings", entityId: "general" });
  revalidatePath("/admin/settings");
  return { ok: true, message: "General settings saved." };
}
