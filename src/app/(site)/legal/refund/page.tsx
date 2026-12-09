import type { Metadata } from "next";
import { getLocale } from "@/lib/locale";
import { getSiteContent } from "@/lib/settings";
import { LegalShell } from "@/components/site/legal-page";
import { supportEmail } from "@/lib/env";

export const metadata: Metadata = { title: "Refund Policy" };

export default async function RefundPage() {
  const locale = await getLocale();
  const content = await getSiteContent();

  return (
    <LegalShell locale={locale} content={content} title={locale === "fil" ? "Patakaran sa Refund" : "Refund Policy"} updated={content.legal.effectiveDate}>
      {locale === "fil" ? (
        <>
          <p>
            Dahil ang mga produkto ay digital at agad na ipinapadala sa pamamagitan ng email, ang nilalayong patakaran
            ng MasterLabX ay <strong>walang refund</strong>, alinsunod sa mga naaangkop na batas sa proteksyon ng
            mamimili at mandatory na legal na karapatan.
          </p>
          <h2>1. Bakit walang refund sa digital na produkto</h2>
          <p>
            Ang mga file ay naipapadala na sa iyo at hindi na maibabalik sa dating kalagayan. Ang pagbili ay
            pagsang-ayon sa paghahatid ng digital na nilalaman.
          </p>
          <h2>2. Pagbabayad ng doble o hindi natanggap</h2>
          <p>
            Kung nagbayad ka ng doble, o na-verify ang bayad pero hindi mo natanggap ang produkto sa loob ng
            makatwirang panahon, makipag-ugnayan sa <a href={`mailto:${supportEmail}`}>{supportEmail}</a> kasama ang
            Order ID, reference number, at screenshot. Susuriin namin ang aktwal na transaksyon at iaayos ang delivery
            o ang sobrang bayad.
          </p>
          <h2>3. Naka-verify na problema sa delivery</h2>
          <p>
            Kung na-verify na may problema sa delivery na aming pananagutan, maaaring mag-alok ng kapalit na file o
            angkop na remedyo ayon sa batas. Hindi ito garantiya ng refund sa lahat ng kaso.
          </p>
          <h2>4. Mga mandatory na karapatan</h2>
          <p>
            Walang nakasaad dito ang naglilimita sa iyong mga karapatan sa ilalim ng naaangkop na batas ng mamimili.
            Ang anumang statutory na refund window ay: {content.legal.refundWindowNote}.
          </p>
          <h2>5. Paano mag-request ng review</h2>
          <p>
            Ipadala sa {supportEmail} ang Order ID, email ng account, petsa ng bayad, at detalyadong paliwanag.
            Sasagutin namin ang request sa lalong madaling panahon. Ang refund requests ay manu-manong sinusuri.
          </p>
        </>
      ) : (
        <>
          <p>
            Because the products are digital and delivered by email, MasterLabX&apos;s intended policy is{" "}
            <strong>no refunds</strong>, subject to applicable consumer-protection laws and mandatory legal rights.
          </p>
          <h2>1. Why digital products are non-refundable</h2>
          <p>
            The files are delivered directly to you and cannot be returned. Purchasing is acceptance of receiving
            digital content.
          </p>
          <h2>2. Duplicate payment or non-receipt</h2>
          <p>
            If you paid twice, or your payment was verified but the product did not arrive within a reasonable period,
            contact <a href={`mailto:${supportEmail}`}>{supportEmail}</a> with your Order ID, reference number, and a
            screenshot. We will check the actual transaction and correct the delivery or the duplicate charge.
          </p>
          <h2>3. Verified delivery problem</h2>
          <p>
            If we verify a delivery problem caused by us, we may provide a replacement file or another appropriate
            remedy required by law. This is not a guarantee of refund in every case.
          </p>
          <h2>4. Mandatory rights</h2>
          <p>
            Nothing in this policy limits your rights under applicable consumer law. The applicable statutory refund
            window is: {content.legal.refundWindowNote}.
          </p>
          <h2>5. How to request a review</h2>
          <p>
            Email {supportEmail} with your Order ID, account email, payment date, and a clear explanation. We will
            respond as soon as possible. Refund requests are reviewed manually.
          </p>
        </>
      )}
    </LegalShell>
  );
}
