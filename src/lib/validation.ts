import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(5)
  .max(254)
  .email("Enter a valid email address")
  .transform((value) => value.toLowerCase());

export const passwordSchema = z
  .string()
  .min(8, "Use at least 8 characters")
  .max(72, "Use at most 72 characters")
  .refine((value) => /[a-zA-Z]/.test(value) && /[0-9]/.test(value), "Include at least one letter and one number");

export const fullNameSchema = z.string().trim().min(2, "Enter your full name").max(120);

export const countrySchema = z.string().trim().min(2, "Select your country").max(80);

export const registerSchema = z
  .object({
    fullName: fullNameSchema,
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string(),
    country: countrySchema,
    agree: z.literal(true, { message: "Please accept the Terms and Privacy Policy." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Enter your password").max(72),
  next: z.string().max(300).optional(),
});

export const resetRequestSchema = z.object({ email: emailSchema });

export const updatePasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

/**
 * Public checkout. The customer does not need an account, but the Gmail address
 * they type is where the product is delivered, so it is required and validated.
 */
export const newOrderSchema = z.object({
  productId: z.string().uuid("That product could not be found"),
  fullName: fullNameSchema,
  email: emailSchema,
  paymentMethod: z.string().trim().max(40).optional().default(""),
  amount: z
    .union([z.string(), z.number()])
    .optional()
    .transform((value) => {
      if (value === undefined || value === null || value === "") return null;
      const parsed = Number(value);
      return Number.isFinite(parsed) && parsed >= 0 && parsed <= 9_999_999 ? parsed : null;
    }),
  referenceId: z.string().trim().max(120).optional().default(""),
  // Free products have no payment date, so it is validated only when present.
  paidOn: z
    .string()
    .optional()
    .transform((value) => (value === "" ? undefined : value))
    .refine((value) => value === undefined || /^\d{4}-\d{2}-\d{2}$/.test(value), "Choose the date you paid")
    .refine((value) => {
      if (value === undefined) return true;
      const date = new Date(`${value}T00:00:00Z`);
      const now = new Date();
      const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
      return date.getTime() <= now.getTime() + 86_400_000 && date.getTime() >= oneYearAgo.getTime();
    }, "Choose a date within the last year"),
});

/** Admin approval: the message the customer will read on the tracking page. */
export const approvalMessageSchema = z.string().trim().min(10, "Write at least 10 characters").max(4000);

/** Admin decline reason. Shown to the customer, who can then resubmit. */
export const declineReasonSchema = z.string().trim().min(10, "Write at least 10 characters").max(2000);

const driveFolderUrlSchema = z
  .string()
  .trim()
  .url("Enter a valid Google Drive folder link")
  .refine((value) => {
    try {
      const url = new URL(value);
      return url.protocol === "https:" && url.hostname === "drive.google.com" && /^\/drive\/folders\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
    } catch {
      return false;
    }
  }, "Use a secure Google Drive folder URL");

const additionalDeliveryLinkSchema = z.object({
  label: z.string().trim().min(1, "Give each additional link a label").max(80),
  url: z.string().trim().url("Enter a valid additional link").refine((value) => new URL(value).protocol === "https:", "Additional links must use HTTPS"),
});

const additionalDeliveryLinksTextSchema = z.string().max(5000).optional().default("").transform((raw, context) => {
  const lines = raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length > 8) {
    context.addIssue({ code: "custom", message: "Add no more than eight additional links." });
    return z.NEVER;
  }
  const links: { label: string; url: string }[] = [];
  for (const line of lines) {
    const separator = line.indexOf("|");
    if (separator < 1) {
      context.addIssue({ code: "custom", message: "Use one link per line in the format Label | https://..." });
      return z.NEVER;
    }
    const parsed = additionalDeliveryLinkSchema.safeParse({ label: line.slice(0, separator), url: line.slice(separator + 1) });
    if (!parsed.success) {
      context.addIssue({ code: "custom", message: parsed.error.issues[0]?.message ?? "Check the additional link." });
      return z.NEVER;
    }
    links.push(parsed.data);
  }
  return links;
});

export const deliveryComposerSchema = z.object({
  orderId: z.string().uuid(),
  requestKey: z.string().uuid(),
  message: z.string().trim().min(10, "Write at least 10 characters").max(4000),
  driveFolderUrl: driveFolderUrlSchema,
  additionalLinks: additionalDeliveryLinksTextSchema,
  resend: z.boolean().default(false),
});

export const announcementSchema = z.object({
  requestKey: z.string().uuid(),
  title: z.string().trim().min(3, "Use at least 3 characters").max(120),
  message: z.string().trim().min(10, "Use at least 10 characters").max(4000),
  category: z.string().trim().max(40).optional().default("General"),
});

export const profileSchema = z.object({
  fullName: fullNameSchema,
  country: countrySchema,
  locale: z.enum(["en", "fil"]),
});

const amountString = z
  .string()
  .trim()
  .min(1, "Enter the amount paid")
  .refine((value) => /^\d{1,7}(\.\d{1,2})?$/.test(value), "Use a number like 199 or 199.50")
  .transform((value) => Number(value));

export const receiptMetaSchema = z.object({
  orderId: z.string().uuid(),
  amount: amountString,
  currency: z.enum(["PHP", "USD"]),
  referenceId: z.string().trim().max(120).optional().default(""),
  paidOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the payment date")
    .refine((value) => {
      const date = new Date(`${value}T00:00:00Z`);
      const now = new Date();
      const oneYearAgo = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
      return date.getTime() <= now.getTime() + 86_400_000 && date.getTime() >= oneYearAgo.getTime();
    }, "Choose a date within the last year"),
});

export const sampleVideoSchema = z
  .string()
  .trim()
  .max(500)
  .optional()
  .transform((value) => (value ? value : ""));

export const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(70)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens");

export const supportingFileSchema = z.object({
  name: z.string().trim().min(1).max(200),
  size: z.number().int().positive().max(52_428_800, "Files must be 50 MB or smaller"),
  type: z.string().max(120),
});

export const productDraftSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(3, "Enter a product name").max(120),
  nameFil: z.string().trim().max(120).optional().default(""),
  slug: slugSchema,
  shortDesc: z.string().trim().min(20, "Write at least 20 characters").max(300),
  shortDescFil: z.string().trim().max(300).optional().default(""),
  fullDesc: z.string().trim().min(40, "Write at least 40 characters").max(8000),
  fullDescFil: z.string().trim().max(8000).optional().default(""),
  pricePhp: z
    .string()
    .trim()
    .regex(/^\d{1,6}(\.\d{1,2})?$/, "Enter a valid PHP price")
    .optional()
    .default(""),
  priceUsd: z
    .string()
    .trim()
    .regex(/^\d{1,5}(\.\d{1,2})?$/, "Enter a valid USD price")
    .optional()
    .default(""),
  isFree: z.enum(["true", "false"]).default("false"),
  expectedReleaseDate: z.string().trim().optional().default("").refine((value) => {
    if (!value) return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "Choose a valid expected release date"),
  categoryId: z.string().uuid("Choose a niche"),
  features: z.string().max(2000).optional().default(""),
  featuresFil: z.string().max(2000).optional().default(""),
  benefits: z.string().max(2000).optional().default(""),
  benefitsFil: z.string().max(2000).optional().default(""),
  sampleVideoUrl: sampleVideoSchema,
  sampleVideoTitle: z.string().trim().max(140).optional().default(""),
  requiresSkillNote: z.string().trim().max(500).optional().default(""),
  status: z.enum(["draft", "published", "coming_soon", "archived"]).default("draft"),
  isFeatured: z.enum(["true", "false"]).default("false"),
  isNew: z.enum(["true", "false"]).default("false"),
  banners: z.array(z.string().uuid()).max(1).optional().default([]),
  skillFiles: z.array(z.string().uuid()).max(1).optional().default([]),
  sampleVideoFiles: z.array(z.string().uuid()).max(1).optional().default([]),
  removeBanner: z.enum(["true", "false"]).optional().default("false"),
  removeSampleVideo: z.enum(["true", "false"]).optional().default("false"),
});

export const faqSchema = z.object({
  id: z.string().uuid().optional(),
  categoryEn: z.string().trim().min(2).max(80),
  categoryFil: z.string().trim().max(80).optional().default(""),
  questionEn: z.string().trim().min(5).max(300),
  answerEn: z.string().trim().min(5).max(3000),
  questionFil: z.string().trim().max(300).optional().default(""),
  answerFil: z.string().trim().max(3000).optional().default(""),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(100),
  isPublished: z.enum(["true", "false"]).default("true"),
});

export const categorySchema = z.object({
  id: z.string().uuid().optional(),
  nameEn: z.string().trim().min(2).max(80),
  nameFil: z.string().trim().max(80).optional().default(""),
  slug: slugSchema,
  descriptionEn: z.string().trim().max(400).optional().default(""),
  descriptionFil: z.string().trim().max(400).optional().default(""),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(100),
  isTrending: z.enum(["true", "false"]).default("false"),
  isActive: z.enum(["true", "false"]).default("true"),
});

export const rejectionSchema = z.object({
  orderId: z.string().uuid(),
  receiptId: z.string().uuid(),
  reason: z.string().trim().min(10, "Give the customer a clear reason").max(1000),
});

export const deliverySchema = z.object({
  orderId: z.string().uuid(),
  confirmed: z.literal("on", { message: "You must confirm the Gmail delivery." }),
  deliveryNote: z.string().trim().max(1000).optional().default(""),
});

export const paymentMethodSchema = z.object({
  id: z.enum(["gcash", "maya", "gotyme", "wise", "paypal"]),
  label: z.string().trim().min(2).max(60),
  region: z.enum(["PH", "International"]),
  enabled: z.enum(["true", "false"]),
  accountName: z.string().trim().max(120),
  accountNumber: z.string().trim().max(80),
  bankName: z.string().trim().max(80),
  qrPath: z.string().trim().max(300),
  instructionsEn: z.string().trim().max(1000),
  instructionsFil: z.string().trim().max(1000),
  noteEn: z.string().trim().max(400),
  noteFil: z.string().trim().max(400),
});

export type ProductDraftInput = z.infer<typeof productDraftSchema>;

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!result[key]) result[key] = issue.message;
  }
  return result;
}
