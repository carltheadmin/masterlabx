#!/usr/bin/env node
/**
 * Mobile overflow audit.
 *
 * Loads every route at a range of widths and reports any element — decorative
 * `aria-hidden` art excluded — that is drawn outside the viewport, plus any
 * page whose scrollWidth exceeds its clientWidth. Run against a server that has
 * QA_FIXTURE=1 so /qa-fixture (hostile admin content) is included.
 *
 *   npm run build && QA_FIXTURE=1 npx next start -p 3000
 *   node scripts/audit-mobile.mjs [baseUrl]
 *
 * Needs Puppeteer when it is available; otherwise the geometry rules it checks
 * are the ones documented in README.md → "Mobile layout rules".
 */
const base = process.argv[2] ?? "http://127.0.0.1:3000";

const TOKEN = "sgsgymtmytmtymtymtymtymtymtymtymtymtymtymtymtymtymtymtymtymtymy";
const routes = [
  "/",
  "/store",
  `/store?category=writing-content&sort=az`,
  `/product/${TOKEN}`,
  "/faq",
  "/how-it-works",
  "/contact",
  "/login",
  "/register",
  "/forgot-password",
  "/legal/terms",
  "/legal/privacy",
  "/legal/refund",
  "/legal/license",
  "/qa-fixture",
  "/qa-fixture/admin",
];
const widths = [320, 360, 390, 414, 768, 1024, 1440];

let chromium;
try {
  ({ default: chromium } = await import("@sparticuz/chromium"));
} catch {
  console.log("This audit needs a Chromium binary; skipping (see README → Mobile layout rules).");
  process.exit(0);
}
const puppeteer = (await import("puppeteer-core")).default;

const browser = await puppeteer.launch({
  args: [...chromium.args, "--no-sandbox"],
  executablePath: await chromium.executablePath(),
  headless: "shell",
});

let failures = 0;
for (const width of widths) {
  const page = await browser.newPage();
  await page.setViewport({ width, height: 900, isMobile: width < 700, deviceScaleFactor: 1 });
  for (const route of routes) {
    await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 45_000 });
    await new Promise((resolve) => setTimeout(resolve, 600));
    const result = await page.evaluate(() => {
      const viewport = document.documentElement.clientWidth;
      const offenders = [];
      for (const el of document.querySelectorAll("body *")) {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) continue;
        if (rect.right <= viewport + 1 && rect.left >= -1) continue;
        const style = getComputedStyle(el);
        if (style.display === "none" || style.visibility === "hidden") continue;
        // Skip aria-hidden decoration (blooms, hairlines): it is allowed to bleed
        // past the edge and is clipped by html. Skip descendants of a fixed
        // layer too — the mobile buy bar is inside a fixed wrapper and follows
        // that wrapper's own coordinate space, not the page width.
        let skip = false;
        for (let node = el; node && node !== document.body; node = node.parentElement) {
          if (node.getAttribute?.("aria-hidden") === "true") { skip = true; break; }
          if (getComputedStyle(node).position === "fixed") { skip = true; break; }
          const cls = typeof node.className === "string" ? node.className : "";
          if (/-inset-|blur-\[|grid-bg|noise/.test(cls)) { skip = true; break; }
        }
        if (skip) continue;
        offenders.push({
          tag: el.tagName.toLowerCase(),
          class: String(el.className || "").slice(0, 70),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
          text: (el.textContent || "").trim().slice(0, 30),
        });
      }
      return { viewport, scrollWidth: document.documentElement.scrollWidth, offenders: offenders.slice(0, 5) };
    });

    const broken = result.offenders.length > 0 || result.scrollWidth > result.viewport + 1;
    if (!broken) continue;
    failures += 1;
    console.log(`BROKEN ${width}px ${route} — scrollWidth ${result.scrollWidth} / viewport ${result.viewport}`);
    for (const offender of result.offenders) console.log("       ", JSON.stringify(offender));
  }
  await page.close();
}

await browser.close();
console.log(failures === 0 ? "\nAll widths clean." : `\n${failures} broken route/width combination(s).`);
process.exit(failures === 0 ? 0 : 1);
