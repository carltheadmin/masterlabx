import { notFound } from "next/navigation";

/**
 * The QA fixture renders every storefront/admin surface with hostile content
 * (a 63-character product name, tagline, description and list item with no
 * spaces at all) so mobile overflow regressions are caught before release.
 *
 * Run it with `QA_FIXTURE=1 npm run dev` and open /qa-fixture. Every other
 * environment — including production — answers 404, so the route ships inert.
 */
export function requireFixtureAccess() {
  if (process.env.QA_FIXTURE !== "1") notFound();
}
