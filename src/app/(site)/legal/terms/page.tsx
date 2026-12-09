import type { Metadata } from "next";
import { getLocale } from "@/lib/locale";
import { getSiteContent } from "@/lib/settings";
import { LegalShell } from "@/components/site/legal-page";
import { discordUrl, supportEmail } from "@/lib/env";

export const metadata: Metadata = { title: "Terms of Service" };

export default async function TermsPage() {
  const locale = await getLocale();
  const content = await getSiteContent();
  const business = content.legal.businessName;

  return (
    <LegalShell locale={locale} content={content} title={locale === "fil" ? "Mga Tuntunin ng Serbisyo" : "Terms of Service"} updated={content.legal.effectiveDate}>
      {locale === "fil" ? (
        <>
          <p>
            Maligayang pagdating sa MasterLabX. Ang paggamit ng website na ito at pagbili ng mga produkto ay
            nangangahulugan ng pagsang-ayon sa mga tuntuning nakasaad dito. Ang MasterLabX ay pinapatakbo ng {business}.
          </p>
          <h2>1. Mga Produkto</h2>
          <p>
            Ang MasterLabX ay nagbebenta ng mga digital na Claude Skill, kasama ang bonus Masterprompt at kumpletong video
            guide sa bawat bayad na order. Ang mga produkto ay para sa personal na paggamit at maaaring mangailangan ng
            compatible na Claude account. Ang mga requirement ay nakasaad sa product page.
          </p>
          <h2>2. Account</h2>
          <p>
            Kailangan ang account para mag-order. Responsibilidad mo ang pagpapanatiling kumpidensyal ng password at
            pagbibigay ng aktibong email. Ang pagbabahagi ng account at pagbubukas ng account sa ibang tao ay hindi
            pinapayagan.
          </p>
          <h2>3. Mga Order at Bayad</h2>
          <p>
            Isang produkto kada order at walang shopping cart. Manu-manong sinusuri ang mga resibo ng bayad. Ang
            pagsusumite ng resibo ay hindi awtomatikong nag-aapruba sa order. Maaaring tanggihan ang pekeng, kulang, o
            hindi mababasang resibo, at hihilingin ang pagsumite muli.
          </p>
          <h2>4. Delivery</h2>
          <p>
            Pagkatapos ma-verify ang bayad, manu-manong ipinapadala ang produkto at mga bonus sa rehistradong Gmail
            address. Hindi garantiya ang instant delivery. Tingnan ang Inbox, Spam, at Promotions. Kung wala pa rin,
            makipag-ugnayan sa support na may Order ID.
          </p>
          <h2>5. Lisensya</h2>
          <p>
            Ang mga biniling produkto ay para sa personal na paggamit. Bawal ang muling pagbebenta, pamamahagi,
            pagbabahagi, at pampublikong pag-upload ng orihinal na file. Tingnan ang{" "}
            <a href="/legal/license">Digital Product License</a>.
          </p>
          <h2>6. Mga Refund</h2>
          <p>
            Ang nilalayong patakaran ay walang refund para sa mga digital na produkto, alinsunod sa mga naaangkop na
            batas at mandatory na karapatan ng mamimili. Tingnan ang <a href="/legal/refund">Refund Policy</a>.
          </p>
          <h2>7. Pinapayagan at Ipinagbabawal</h2>
          <ul>
            <li>Bawal ang paggamit ng site para sa panloloko, spam, o ilegal na gawain.</li>
            <li>Bawal ang pagsubok na i-access ang account ng iba, admin area, o pribadong file nang walang pahintulot.</li>
            <li>Bawal ang pag-upload ng malisyosong file, pekeng resibo, o mapanlinlang na impormasyon.</li>
          </ul>
          <h2>8. Pagbabago</h2>
          <p>
            Maaaring i-update ang mga tuntuning ito. Ang mga materyal na pagbabago ay ilalathala sa page na ito kasama
            ang bagong petsa. Ang patuloy na paggamit pagkatapos ng update ay pagsang-ayon sa mga bagong tuntunin.
          </p>
          <h2>9. Kontak</h2>
          <p>
            Email: <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
            <br />
            Discord: <a href={discordUrl}>{discordUrl}</a>
          </p>
          <h2>10. Hurisdiksyon</h2>
          <p>
            Ang mga tuntuning ito ay pinamamahalaan ng mga batas ng {content.legal.jurisdiction}. Ang mga detalye ng
            negosyo at address ay pinupunan ng may-ari ng tindahan.
          </p>
        </>
      ) : (
        <>
          <p>
            Welcome to MasterLabX. By using this website and purchasing our products you agree to these terms. MasterLabX
            is operated by {business}.
          </p>
          <h2>1. Products</h2>
          <p>
            MasterLabX sells digital Claude Skills. Every paid order includes the Claude Skill, a bonus Masterprompt, and
            a full video guide. Products are for personal use and may require a compatible Claude account; requirements
            are stated on each product page.
          </p>
          <h2>2. Accounts</h2>
          <p>
            An account is required to order. You are responsible for keeping your password confidential and for
            maintaining an active email address. Sharing accounts with other people is not permitted.
          </p>
          <h2>3. Orders and payments</h2>
          <p>
            One product per order; there is no shopping cart. Payment receipts are reviewed manually by the
            administrator. Submitting a receipt never approves an order automatically. Incomplete, unreadable, or
            fraudulent receipts may be rejected with a reason and must be resubmitted.
          </p>
          <h2>4. Delivery</h2>
          <p>
            After payment verification, the product and its bonuses are sent manually to your registered Gmail address.
            Instant delivery is not guaranteed. Check Inbox, Spam, and Promotions; if nothing arrives, contact support
            with your Order ID.
          </p>
          <h2>5. License</h2>
          <p>
            Purchased products are licensed for personal use. Reselling, redistributing, sharing, or publicly uploading
            original product files is prohibited. See the <a href="/legal/license">Digital Product License</a>.
          </p>
          <h2>6. Refunds</h2>
          <p>
            Our intended policy is no refunds for digital products, subject to applicable consumer-protection laws and
            mandatory legal rights. See the <a href="/legal/refund">Refund Policy</a>.
          </p>
          <h2>7. Acceptable use</h2>
          <ul>
            <li>Do not use the site for fraud, spam, or unlawful activity.</li>
            <li>Do not attempt to access another customer&apos;s account, the admin area, or private files without authorization.</li>
            <li>Do not upload malicious files, fake receipts, or misleading information.</li>
          </ul>
          <h2>8. Changes</h2>
          <p>
            We may update these terms. Material changes will be published on this page with a new effective date.
            Continued use after an update constitutes acceptance of the revised terms.
          </p>
          <h2>9. Contact</h2>
          <p>
            Email: <a href={`mailto:${supportEmail}`}>{supportEmail}</a>
            <br />
            Discord: <a href={discordUrl}>{discordUrl}</a>
          </p>
          <h2>10. Governing law</h2>
          <p>
            These terms are governed by the laws of {content.legal.jurisdiction}. The business name and registered
            address placeholders are completed by the store owner.
          </p>
        </>
      )}
    </LegalShell>
  );
}
