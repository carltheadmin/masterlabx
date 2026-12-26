import type { Bilingual } from "@/lib/i18n";

export type ProductStatus = "draft" | "published" | "coming_soon" | "archived";
export type OrderStatus = "pending" | "receipt_submitted" | "rejected" | "verified" | "delivered" | "cancelled";

export type Category = {
  id: string;
  slug: string;
  name_en: string;
  name_fil: string;
  description_en: string;
  description_fil: string;
  sort_order: number;
  is_trending: boolean;
  is_active: boolean;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  name_fil: string;
  short_desc: string;
  short_desc_fil: string;
  full_desc: string;
  full_desc_fil: string;
  banner_path: string | null;
  banner_original_path: string | null;
  banner_alt: string;
  price_usd: number;
  price_php: number | null;
  is_free: boolean;
  category_id: string | null;
  category: string | null;
  features: string[];
  features_fil: string[];
  benefits: string[];
  benefits_fil: string[];
  sample_video_url: string | null;
  sample_video_path: string | null;
  sample_video_mime: string | null;
  sample_video_size: number | null;
  sample_video_title: string;
  skill_file_path: string | null;
  is_featured: boolean;
  is_new: boolean;
  notify_product_updates?: boolean;
  status: ProductStatus;
  expected_release_date: string | null;
  published_at: string | null;
  sales_count: number;
  requires_skill_note: string;
  created_at: string;
  updated_at: string;
  categories?: Pick<Category, "name_en" | "name_fil" | "slug"> | null;
};

export type Receipt = {
  id: string;
  order_id: string;
  file_path: string;
  file_name: string;
  mime_type: string;
  size_bytes: number;
  amount: number;
  currency: string;
  reference_id: string;
  paid_on: string;
  status: "pending" | "approved" | "rejected";
  admin_note: string | null;
  created_at: string;
  reviewed_at: string | null;
};

export type OrderDelivery = {
  id: string;
  order_id: string;
  message: string;
  drive_folder_url: string;
  additional_links: { label: string; url: string }[];
  email_status: "draft" | "sending" | "sent" | "failed";
  sent_at: string | null;
};

export type Order = {
  id: string;
  order_code: string;
  user_id: string;
  product_id: string | null;
  product_name: string;
  product_slug: string;
  payment_method: string;
  amount_paid: number | null;
  amount_expected: number | null;
  currency: string;
  price_php: number | null;
  price_usd: number | null;
  reference_id: string | null;
  paid_on: string | null;
  receipt_path: string | null;
  current_receipt_id: string | null;
  status: OrderStatus;
  rejection_reason: string | null;
  verified_at: string | null;
  verified_by: string | null;
  delivered_at: string | null;
  delivered_by: string | null;
  delivery_confirmed: boolean;
  delivery_note: string | null;
  customer_email: string;
  account_email: string | null;
  created_at: string;
  updated_at: string;
  receipts?: Receipt[];
  delivery?: OrderDelivery | null;
  profiles?: { full_name: string; email: string } | null;
  products?: { name: string; slug: string; banner_path: string | null; skill_file_path: string | null } | null;
};

export type StoreAnnouncement = {
  id: string;
  title: string;
  message: string;
  category: string;
  created_at: string;
  read_at: string | null;
};

export type Notification = {
  id: string;
  user_id: string;
  title: string;
  body: string;
  title_fil: string;
  body_fil: string;
  type: string;
  link: string | null;
  order_id: string | null;
  read: boolean;
  created_at: string;
};

export type Profile = {
  id: string;
  full_name: string;
  email: string;
  country: string;
  role: "customer" | "admin";
  locale: string;
  is_blocked: boolean;
  notes: string;
  created_at: string;
};

export type Faq = {
  id: string;
  category_en: string;
  category_fil: string;
  question_en: string;
  answer_en: string;
  question_fil: string;
  answer_fil: string;
  sort_order: number;
  is_published: boolean;
};

export type PaymentMethodSetting = {
  id: "gcash" | "maya" | "gotyme" | "wise" | "paypal";
  label: string;
  region: "PH" | "International";
  enabled: boolean;
  accountName: string;
  accountNumber: string;
  bankName: string;
  qrPath: string;
  instructions: Bilingual;
  note: Bilingual;
};

export type SiteContent = {
  announcement: Bilingual;
  hero: {
    eyebrow: Bilingual;
    titleTop: Bilingual;
    titleHighlight: Bilingual;
    titleEnd: Bilingual;
    description: Bilingual;
    primaryLabel: Bilingual;
    secondaryLabel: Bilingual;
    includedTitle: Bilingual;
    included: { title: Bilingual; body: Bilingual }[];
  };
  trust: {
    ordersValue: string;
    ordersLabel: Bilingual;
    ratingMode: "hidden" | "confirmed";
    ratingValue: string;
    ratingLabel: Bilingual;
    reviewCount: string;
    reviewCountLabel: Bilingual;
    verificationValue: string;
    verificationLabel: Bilingual;
    note: Bilingual;
  };
  featured: { eyebrow: Bilingual; title: Bilingual; description: Bilingual; limit: number };
  latest: { eyebrow: Bilingual; title: Bilingual; description: Bilingual; limit: number; enabled: boolean };
  categories: { eyebrow: Bilingual; title: Bilingual; description: Bilingual };
  bonuses: { eyebrow: Bilingual; title: Bilingual; description: Bilingual; items: { number: string; title: Bilingual; body: Bilingual }[] };
  howItWorks: { eyebrow: Bilingual; title: Bilingual; description: Bilingual; steps: { title: Bilingual; body: Bilingual }[] };
  why: { eyebrow: Bilingual; title: Bilingual; description: Bilingual; items: { title: Bilingual; body: Bilingual }[] };
  faqPreview: { eyebrow: Bilingual; title: Bilingual; description: Bilingual; limit: number };
  contact: { eyebrow: Bilingual; title: Bilingual; description: Bilingual; responseNote: Bilingual };
  store: { title: Bilingual; description: Bilingual };
  howItWorksPage: { title: Bilingual; description: Bilingual; deliveryHeading: Bilingual; deliveryBody: Bilingual; paymentHeading: Bilingual; paymentBody: Bilingual };
  faqPage: { title: Bilingual; description: Bilingual };
  contactPage: { title: Bilingual; description: Bilingual; discordBody: Bilingual; emailBody: Bilingual };
  footer: { description: Bilingual };
  legal: {
    businessName: string;
    registeredAddress: string;
    jurisdiction: string;
    effectiveDate: string;
    refundWindowNote: string;
  };
};

export type EmailSettings = {
  senderName: string;
  supportEmail: string;
  adminNotificationEmail: string;
  signature: string;
  verificationEnabled: boolean;
  resetEnabled: boolean;
  securityNoticesEnabled: boolean;
  deliveryTemplate: Bilingual;
};

export type GeneralSettings = {
  storeName: string;
  supportEmail: string;
  discordUrl: string;
  maintenanceNote: Bilingual;
  enabledLocales: string[];
};

export type PaymentSettings = { methods: PaymentMethodSetting[] };
