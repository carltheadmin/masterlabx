import assert from "node:assert/strict";
import test from "node:test";
import { formatBytes, isDirectVideoUrl, isValidSampleVideoUrl, productPriceLabel, slugify, orderStatusTone, formatMoney } from "../src/lib/format";

test("slugify normalises names", () => {
  assert.equal(slugify("Viral Caption Engine!"), "viral-caption-engine");
  assert.equal(slugify("  Ñandú  Prod  "), "nandu-prod");
  assert.equal(slugify("---"), "");
});

test("only direct https video files are accepted as a pasted sample link", () => {
  assert.equal(isValidSampleVideoUrl(""), true);
  assert.equal(isValidSampleVideoUrl("https://cdn.example.com/demo.mp4"), true);
  assert.equal(isValidSampleVideoUrl("https://cdn.example.com/demo.webm"), true);
  // External page links are rejected: the player is a native <video> element.
  assert.equal(isValidSampleVideoUrl("https://www.youtube.com/watch?v=abc123"), false);
  assert.equal(isValidSampleVideoUrl("https://youtu.be/abc123"), false);
  assert.equal(isValidSampleVideoUrl("https://vimeo.com/123456"), false);
  assert.equal(isValidSampleVideoUrl("http://cdn.example.com/demo.mp4"), false);
  assert.equal(isValidSampleVideoUrl("javascript:alert(1)"), false);
});

test("price labels prefer PHP and fall back to USD or Free", () => {
  assert.equal(productPriceLabel({ is_free: false, price_php: 199, price_usd: 4 }, "en", "Free"), "₱199");
  assert.equal(productPriceLabel({ is_free: false, price_php: null, price_usd: 5 }, "en", "Free"), "$5");
  assert.equal(productPriceLabel({ is_free: false, price_php: null, price_usd: 5.5 }, "en", "Free"), "$5.50");
  assert.equal(productPriceLabel({ is_free: true, price_php: null, price_usd: 0 }, "en", "Free"), "Free");
});

test("money formatting handles missing values", () => {
  assert.equal(formatMoney(null), "—");
  assert.equal(formatMoney(1000, "PHP").startsWith("₱"), true);
});

test("byte formatting is human readable", () => {
  assert.equal(formatBytes(0), "0 B");
  assert.equal(formatBytes(1536), "1.5 KB");
});

test("order status tones map to distinct badges", () => {
  assert.equal(orderStatusTone("delivered"), "success");
  assert.equal(orderStatusTone("rejected"), "danger");
  assert.equal(orderStatusTone("receipt_submitted"), "info");
  assert.equal(orderStatusTone("pending"), "warn");
  assert.equal(orderStatusTone("unknown"), "neutral");
});

test("uploaded sample video wins over a pasted link", () => {
  // Direct file links are the only things the inline player can stream.
  assert.equal(isDirectVideoUrl("https://cdn.example.com/demo.mp4"), true);
  assert.equal(isDirectVideoUrl("https://cdn.example.com/demo.mp4?token=1"), true);
  assert.equal(isDirectVideoUrl("https://cdn.example.com/demo.webm#t=1"), true);
  assert.equal(isDirectVideoUrl("https://www.youtube.com/watch?v=abc123"), false);
  assert.equal(isDirectVideoUrl("https://vimeo.com/123456"), false);
  assert.equal(isDirectVideoUrl(""), false);
  assert.equal(isDirectVideoUrl(null), false);
});
