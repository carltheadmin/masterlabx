import assert from "node:assert/strict";
import test from "node:test";
import { safeNextPath } from "../src/lib/redirects";
import { sniffFileType } from "../src/lib/file-signatures";
import { isLocale, normalizeLocale, t, dictionariesParityCheck } from "./helpers/i18n-check";

test("redirects never leave the site", () => {
  assert.equal(safeNextPath("/account/orders"), "/account/orders");
  assert.equal(safeNextPath("/admin"), "/admin");
  assert.equal(safeNextPath("https://evil.example.com"), "/account");
  assert.equal(safeNextPath("//evil.example.com"), "/account");
  assert.equal(safeNextPath("/\\evil.example.com"), "/account");
  assert.equal(safeNextPath("javascript:alert(1)"), "/account");
  assert.equal(safeNextPath("/login"), "/account");
  assert.equal(safeNextPath(undefined), "/account");
  assert.equal(safeNextPath(""), "/account");
});

test("file signatures are verified from bytes, not the browser MIME type", () => {
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 0, 0, 0, 0]);
  const pdf = new TextEncoder().encode("%PDF-1.7\nmore bytes here");
  const zip = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const fake = new TextEncoder().encode("<html>definitely not an image</html>");
  assert.equal(sniffFileType(png), "image/png");
  assert.equal(sniffFileType(pdf), "application/pdf");
  assert.equal(sniffFileType(zip), "application/zip");
  assert.equal(sniffFileType(fake), null);
});

test("locales are validated rather than trusted from cookies", () => {
  assert.equal(isLocale("en"), true);
  assert.equal(isLocale("fil"), true);
  assert.equal(isLocale("ceb"), false);
  assert.equal(normalizeLocale("bogus"), "en");
});

test("English and Filipino dictionaries have the same keys", () => {
  const missing = dictionariesParityCheck();
  assert.deepEqual(missing, [], `missing translations: ${missing.join(", ")}`);
});

test("translations resolve and fall back to English", () => {
  assert.equal(t("fil", "checkout.title"), "Checkout");
  assert.equal(t("en", "nav.store"), "Store");
});
