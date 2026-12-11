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
    assert.match(html, /MasterLabX/, `${name} should carry the brand`);
    assert.match(html, /masterlabx-email-logo\.png/, `${name} should use the supplied logo`);
    assert.match(html, /#08070d/i, `${name} should use the dark email canvas`);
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
  assert.match(html, /Welcome to MasterLabX!/);
  assert.match(html, /Thank you for joining MasterLabX/);
  assert.match(html, /Confirm My Email/);
  assert.match(html, /Master AI\. Create More\./);
});
