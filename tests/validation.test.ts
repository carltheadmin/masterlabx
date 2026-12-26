import assert from "node:assert/strict";
import test from "node:test";
import {
  emailSchema,
  passwordSchema,
  registerSchema,
  receiptMetaSchema,
  productDraftSchema,
  deliveryComposerSchema,
  slugSchema,
  announcementSchema,
} from "../src/lib/validation";

test("email is trimmed and lowercased", () => {
  const result = emailSchema.safeParse("  Buyer@Gmail.COM ");
  assert.equal(result.success, true);
  if (result.success) assert.equal(result.data, "buyer@gmail.com");
});

test("invalid email is rejected", () => {
  assert.equal(emailSchema.safeParse("not-an-email").success, false);
  assert.equal(emailSchema.safeParse("").success, false);
});

test("passwords require letters and numbers with a minimum length", () => {
  assert.equal(passwordSchema.safeParse("short1").success, false);
  assert.equal(passwordSchema.safeParse("alllettersonly").success, false);
  assert.equal(passwordSchema.safeParse("1234567890").success, false);
  assert.equal(passwordSchema.safeParse("Masterlabx2026").success, true);
});

test("registration requires matching passwords and accepted terms", () => {
  const base = {
    fullName: "Maria Santos",
    email: "maria@gmail.com",
    password: "Masterlabx2026",
    confirmPassword: "Masterlabx2026",
    country: "Philippines",
    agree: true as const,
  };
  assert.equal(registerSchema.safeParse(base).success, true);
  assert.equal(registerSchema.safeParse({ ...base, confirmPassword: "Different2026" }).success, false);
  assert.equal(registerSchema.safeParse({ ...base, agree: false }).success, false);
});

test("receipt amounts accept two decimals and reject junk", () => {
  const base = {
    orderId: "dfcad2d8-b38f-4a49-8482-bf9c5fa0dbd9",
    currency: "PHP" as const,
    referenceId: "12345",
    paidOn: new Date().toISOString().slice(0, 10),
  };
  const ok = receiptMetaSchema.safeParse({ ...base, amount: "199.50" });
  assert.equal(ok.success, true);
  if (ok.success) assert.equal(ok.data.amount, 199.5);
  assert.equal(receiptMetaSchema.safeParse({ ...base, amount: "abc" }).success, false);
  assert.equal(receiptMetaSchema.safeParse({ ...base, amount: "-5" }).success, false);
  assert.equal(receiptMetaSchema.safeParse({ ...base, paidOn: "1999-01-01" }).success, false);
});

test("delivery composer accepts secure Drive folders and labeled HTTPS links", () => {
  const base = {
    orderId: "dfcad2d8-b38f-4a49-8482-bf9c5fa0dbd9",
    requestKey: "3e94fe17-1a20-4d77-915e-3774f2ff2d29",
    message: "Your product is ready. Thank you for your order!",
    driveFolderUrl: "https://drive.google.com/drive/folders/Abc_123-xyz?usp=sharing",
    additionalLinks: "Video guide | https://example.com/guide",
    resend: false,
  };
  const parsed = deliveryComposerSchema.safeParse(base);
  assert.equal(parsed.success, true);
  if (parsed.success) assert.deepEqual(parsed.data.additionalLinks, [{ label: "Video guide", url: "https://example.com/guide" }]);
  assert.equal(deliveryComposerSchema.safeParse({ ...base, driveFolderUrl: "https://drive.google.com/file/d/Abc_123" }).success, false);
  assert.equal(deliveryComposerSchema.safeParse({ ...base, driveFolderUrl: "http://drive.google.com/drive/folders/Abc_123" }).success, false);
  assert.equal(deliveryComposerSchema.safeParse({ ...base, additionalLinks: "Unsafe | javascript:alert(1)" }).success, false);
  assert.equal(deliveryComposerSchema.safeParse({ ...base, additionalLinks: "Missing label separator" }).success, false);
});

test("slugs reject unsafe characters", () => {
  assert.equal(slugSchema.safeParse("viral-caption-engine").success, true);
  assert.equal(slugSchema.safeParse("Viral Caption").success, false);
  assert.equal(slugSchema.safeParse("../etc/passwd").success, false);
});

test("product draft requires core fields", () => {
  const result = productDraftSchema.safeParse({
    name: "Viral Caption Engine",
    slug: "viral-caption-engine",
    shortDesc: "A short description that is long enough to pass.",
    fullDesc: "A much longer description that explains the product in enough detail for validation.",
    categoryId: "dfcad2d8-b38f-4a49-8482-bf9c5fa0dbd9",
  });
  assert.equal(result.success, true);
  const bad = productDraftSchema.safeParse({ name: "x", slug: "Bad Slug", shortDesc: "too short", fullDesc: "too short", categoryId: "nope" });
  assert.equal(bad.success, false);
  if (!bad.success) {
    const keys = bad.error.issues.map((issue) => issue.path.join("."));
    for (const key of ["name", "slug", "shortDesc", "fullDesc", "categoryId"]) assert.ok(keys.includes(key), `expected error for ${key}`);
  }
});

test("Coming Soon product drafts accept an optional real calendar date", () => {
  const base = {
    name: "Workflow Skill",
    slug: "workflow-skill",
    shortDesc: "A useful Skill description with enough detail.",
    fullDesc: "A complete explanation of what the Claude Skill does and how it fits a supported workflow.",
    categoryId: "dfcad2d8-b38f-4a49-8482-bf9c5fa0dbd9",
    status: "coming_soon",
  };
  assert.equal(productDraftSchema.safeParse(base).success, true);
  assert.equal(productDraftSchema.safeParse({ ...base, expectedReleaseDate: "2027-02-28" }).success, true);
  assert.equal(productDraftSchema.safeParse({ ...base, expectedReleaseDate: "2027-02-31" }).success, false);
});

test("announcement fields require a UUID key and bounded public copy", () => {
  const base = {
    requestKey: "3e94fe17-1a20-4d77-915e-3774f2ff2d29",
    title: "Store update",
    message: "A brief community update for our customers.",
    category: "Store update",
  };
  assert.equal(announcementSchema.safeParse(base).success, true);
  assert.equal(announcementSchema.safeParse({ ...base, requestKey: "not-a-uuid" }).success, false);
  assert.equal(announcementSchema.safeParse({ ...base, message: "short" }).success, false);
});
