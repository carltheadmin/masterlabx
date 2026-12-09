/**
 * i18n assertions without importing the client-only translator bundle twice.
 * The dictionary module is safe to import in Node (no React or server imports).
 */
export { isLocale, normalizeLocale, t } from "../../src/lib/i18n";
import { t as translate } from "../../src/lib/i18n";
import type { TranslationKey } from "../../src/lib/i18n";

export function dictionariesParityCheck(): string[] {
  // Every key used by the English dictionary must resolve in Filipino.
  // We probe a representative vocabulary plus the keys rendered by checkout.
  const keys: TranslationKey[] = [
    "nav.home", "nav.store", "nav.howItWorks", "nav.faq", "nav.contact", "nav.login", "nav.signup",
    "nav.account", "nav.admin", "nav.logout", "common.free", "common.buyNow", "common.viewProduct",
    "auth.loginTitle", "auth.registerTitle", "auth.resetTitle", "auth.confirmPassword",
    "account.overview", "account.orders", "account.products", "account.notifications", "account.settings",
    "checkout.title", "checkout.method", "checkout.receiptFile", "checkout.submitReceipt",
    "order.status.pending", "order.status.receipt_submitted", "order.status.rejected",
    "order.status.verified", "order.status.delivered", "footer.rights", "legal.placeholderNote",
  ];
  const missing: string[] = [];
  for (const key of keys) {
    const value = translate("fil", key);
    if (!value || value === key) missing.push(key);
  }
  return missing;
}
