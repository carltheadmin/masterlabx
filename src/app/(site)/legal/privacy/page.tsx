import type { Metadata } from "next";
import { getLocale } from "@/lib/locale";
import { getSiteContent } from "@/lib/settings";
import { LegalShell } from "@/components/site/legal-page";
import { supportEmail } from "@/lib/env";

export const metadata: Metadata = { title: "Privacy Policy" };

export default async function PrivacyPage() {
  const locale = await getLocale();
  const content = await getSiteContent();

  return (
    <LegalShell locale={locale} content={content} title={locale === "fil" ? "Patakaran sa Privacy" : "Privacy Policy"} updated={content.legal.effectiveDate}>
      {locale === "fil" ? (
        <>
          <p>
            Iginagalang ng MasterLabX ang privacy mo. Ipinapaliwanag ng patakarang ito kung anong impormasyon ang
            kinokolekta namin, bakit, at paano ito pinoprotektahan.
          </p>
          <h2>1. Impormasyong Kinokolekta</h2>
          <ul>
            <li><strong>Account:</strong> buong pangalan, email address, bansa, at role.</li>
            <li><strong>Order:</strong> produkto, paraan ng bayad, halaga, reference ID, at petsa ng bayad.</li>
            <li><strong>Resibo:</strong> file ng resibo at ang mga detalyeng isinusumite mo.</li>
            <li><strong>Teknikal:</strong> hashed na identifier para sa rate limiting at pang-aabuso, at activity logs ng admin.</li>
            <li><strong>Mga abiso:</strong> mga notification sa loob ng website.</li>
          </ul>
          <p>Hindi kami kumokolekta ng password sa plain text, OTP, o mga detalye ng card.</p>
          <h2>2. Paano Ginagamit</h2>
          <p>
            Ginagamit ang impormasyon upang magawa ang account, maproseso ang order, ma-verify ang bayad, maihatid ang
            produkto sa rehistradong Gmail, maipadala ang mahahalagang abiso, at maprotektahan ang site.
          </p>
          <h2>3. Mga Service Provider</h2>
          <ul>
            <li>Supabase — database, authentication, at private storage.</li>
            <li>Vercel — website hosting.</li>
            <li>Google Gmail — manu-manong delivery at transactional email kung naka-configure.</li>
          </ul>
          <h2>4. Pagbabahagi</h2>
          <p>
            Hindi namin ibinebenta ang personal na impormasyon. Ibabahagi lamang ito sa mga service provider na
            kailangan para patakbuhin ang store, o kapag inuutos ng batas.
          </p>
          <h2>5. Pagpapanatili at Seguridad</h2>
          <p>
            Pinapanatili ang account at order records habang aktibo ang account o kailangan para sa accounting at
            legal na obligasyon. Gumagamit kami ng password hashing, email verification, secure sessions, row-level
            security, private storage, at server-side validation. Walang sistema ang 100% secure, kaya huwag magbahagi
            ng password.
          </p>
          <h2>6. Mga Karapatan Mo</h2>
          <p>
            Maaari kang humiling ng access, pagwawasto, o pagtanggal ng iyong personal na impormasyon, alinsunod sa
            naaangkop na batas. Makipag-ugnayan sa {supportEmail}. Ang ilang records ng order ay maaaring panatilihin
            para sa legal at accounting na dahilan.
          </p>
          <h2>7. Cookies</h2>
          <p>
            Gumagamit kami ng session cookies para sa login at isang preference cookie para sa wikang English o
            Filipino. Hindi kami gumagamit ng third-party advertising trackers.
          </p>
          <h2>8. Mga Bata</h2>
          <p>Ang site ay hindi para sa mga batang wala pang 13 taong gulang.</p>
          <h2>9. Pagbabago at Kontak</h2>
          <p>
            Maaaring i-update ang patakarang ito. Para sa mga tanong: <a href={`mailto:${supportEmail}`}>{supportEmail}</a>.
            Ang business name at address ay pinupunan ng may-ari: {content.legal.businessName}, {content.legal.registeredAddress}.
          </p>
        </>
      ) : (
        <>
          <p>
            MasterLabX respects your privacy. This policy explains what information we collect, why we collect it, and
            how it is protected.
          </p>
          <h2>1. Information we collect</h2>
          <ul>
            <li><strong>Account:</strong> full name, email address, country, and role.</li>
            <li><strong>Order:</strong> product, payment method, amount, reference ID, and payment date.</li>
            <li><strong>Receipts:</strong> the uploaded receipt file and the details you submit.</li>
            <li><strong>Technical:</strong> a hashed identifier for rate limiting and abuse prevention, plus admin activity logs.</li>
            <li><strong>Notifications:</strong> in-app messages about your orders.</li>
          </ul>
          <p>We never collect plain-text passwords, one-time codes, or card details.</p>
          <h2>2. How we use it</h2>
          <p>
            We use this information to create and secure your account, process orders, verify payments manually, deliver
            products to your registered Gmail, send essential notices, and protect the site from abuse.
          </p>
          <h2>3. Service providers</h2>
          <ul>
            <li>Supabase — database, authentication, and private storage.</li>
            <li>Vercel — website hosting.</li>
            <li>Google Gmail — manual delivery and transactional email when configured.</li>
          </ul>
          <h2>4. Sharing</h2>
          <p>
            We do not sell personal information. We share it only with the service providers needed to run the store, or
            when required by law.
          </p>
          <h2>5. Retention and security</h2>
          <p>
            Account and order records are retained while your account is active or as needed for accounting and legal
            obligations. We use password hashing, email verification, secure sessions, row-level security, private
            storage, and server-side validation. No system is completely secure, so never share your password.
          </p>
          <h2>6. Your rights</h2>
          <p>
            You may request access to, correction of, or deletion of your personal information, subject to applicable
            law. Contact {supportEmail}. Some order records may be retained for legal and accounting purposes.
          </p>
          <h2>7. Cookies</h2>
          <p>
            We use session cookies for authentication and one preference cookie for English or Filipino. We do not use
            third-party advertising trackers.
          </p>
          <h2>8. Children</h2>
          <p>The site is not intended for children under 13.</p>
          <h2>9. Changes and contact</h2>
          <p>
            We may update this policy. Questions: <a href={`mailto:${supportEmail}`}>{supportEmail}</a>. The business
            name and address are completed by the store owner: {content.legal.businessName},{" "}
            {content.legal.registeredAddress}.
          </p>
        </>
      )}
    </LegalShell>
  );
}
