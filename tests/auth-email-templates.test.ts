import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

const templateDir = join(process.cwd(), "supabase", "templates");
const templates = readdirSync(templateDir).filter((name) => name.endsWith(".html"));
const supportedVariables = new Set([
  "ConfirmationURL", "Email", "SiteURL", "Token", "NewEmail", "OldEmail", "OldPhone",
  "Phone", "FactorType", "Provider",
]);

test("every Supabase auth email template is branded and has valid template variables", () => {
  assert.equal(templates.length, 13);
  for (const name of templates) {
    const html = readFileSync(join(templateDir, name), "utf8");
    assert.match(html, /FlowSkill/, `${name} should carry the brand`);
    assert.match(html, /flowskill-wordmark\.png/, `${name} should use the supplied logo`);
    assert.match(html, /background:#0D0D0D/i, `${name} should use the Obsidian email canvas`);
    assert.match(html, /name="color-scheme" content="dark"/i, `${name} should advertise its dark palette`);
    assert.doesNotMatch(html, /Supabase Auth|supabase\.io/i, `${name} should not display default Supabase branding`);
    assert.doesNotMatch(html, /\{\{\{\{|\}\}\}\}/, `${name} should not contain malformed template braces`);
    for (const [, variable] of html.matchAll(/\{\{\s*\.([A-Za-z]+)\s*\}\}/g)) {
      assert.ok(supportedVariables.has(variable), `${name} contains unexpected variable .${variable}`);
    }
  }
});

test("action email templates keep the Supabase secure action URL", () => {
  for (const name of ["confirmation.html", "email_change.html", "invite.html", "magic_link.html", "recovery.html"]) {
    const html = readFileSync(join(templateDir, name), "utf8");
    assert.match(html, /href="\{\{ \.ConfirmationURL \}\}"/, `${name} must use Supabase ConfirmationURL`);
  }
});

test("signup confirmation subject and email CTA remain the requested copy", () => {
  const html = readFileSync(join(templateDir, "confirmation.html"), "utf8");
  assert.match(html, /Welcome to FlowSkill!/);
  assert.match(html, /Thank you for joining FlowSkill/);
  assert.match(html, /Confirm My Email/);
  assert.match(html, /Obsidian Gold/);
});
