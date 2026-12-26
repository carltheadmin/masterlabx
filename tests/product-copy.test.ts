import assert from "node:assert/strict";
import test from "node:test";
import { cleanLegacyCopyValue, cleanProductCopy, cleanProductCopyList } from "../src/lib/product-copy";

test("legacy bonus claims are omitted while supported Skill details remain", () => {
  assert.equal(
    cleanProductCopy("Automates a supported workflow. Includes a Masterprompt and full video guide. Requires Claude.") ,
    "Automates a supported workflow. Requires Claude.",
  );
  assert.deepEqual(
    cleanProductCopyList(["Creates a structured outline.", "Bonus download included.", "Works with a compatible Claude account."]),
    ["Creates a structured outline.", "Works with a compatible Claude account."],
  );
});

test("legacy claims are cleaned recursively in settings copy", () => {
  assert.deepEqual(
    cleanLegacyCopyValue({ hero: { en: "Explore Claude Skills. Bonus prompt included." }, list: ["A useful Skill.", "Full video guide included."] }),
    { hero: { en: "Explore Claude Skills." }, list: ["A useful Skill."] },
  );
});
