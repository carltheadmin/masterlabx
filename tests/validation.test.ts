import assert from "node:assert/strict";
import test from "node:test";
import {
  emailSchema,
  passwordSchema,
  registerSchema,
  receiptMetaSchema,
  productDraftSchema,
  slugSchema,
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
