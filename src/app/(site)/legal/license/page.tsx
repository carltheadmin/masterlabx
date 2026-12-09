import type { Metadata } from "next";
import { getLocale } from "@/lib/locale";
import { getSiteContent } from "@/lib/settings";
import { LegalShell } from "@/components/site/legal-page";
import { supportEmail } from "@/lib/env";

export const metadata: Metadata = { title: "Digital Product License" };

export default async function LicensePage() {
  const locale = await getLocale();
  const content = await getSiteContent();

  return (
    <LegalShell
      locale={locale}
      content={content}
      title={locale === "fil" ? "Lisensya ng Digital Product" : "Digital Product License"}
      updated={content.legal.effectiveDate}
    >
      {locale === "fil" ? (
        <>
          <p>
            Ang lisensyang ito ay para sa lahat ng digital na produktong binili sa MasterLabX, kasama ang Claude Skill,
            bonus Masterprompt, at kumpletong video guide.
          </p>
          <h2>1. Pinapayagan</h2>
          <ul>
            <li>Gamitin ang produkto para sa iyong personal at panloob na proyekto.</li>
            <li>I-customize ang mga prompt at instruction para sa sarili mong pangangailangan.</li>
            <li>Panatilihin ang personal na kopya para sa backup.</li>
            <li>Gamitin sa mga proyektong pinagkikitaan mo, hangga't hindi mo ibinabahagi o ibinebenta ang orihinal na file.</li>
          </ul>
          <h2>2. Ipinagbabawal</h2>
          <ul>
            <li>Muling pagbebenta, paglilisensya, o pagbebenta ng derivative na naglalaman ng orihinal na file.</li>
            <li>Pamamahagi, pagbabahagi, o pagbibigay ng access sa ibang tao.</li>
            <li>Pampublikong pag-upload sa file-sharing, marketplace, o AI prompt library.</li>
            <li>Pag-alis ng attribution o copyright notice.</li>
            <li>Pagpapanggap na ikaw ang may-ari o lumikha ng produkto.</li>
          </ul>
          <h2>3. Limitasyon</h2>
          <p>
            Ang lisensya ay hindi eksklusibo, hindi maililipat, at para lamang sa isang indibidwal na bumili. Ang mga
            third-party na tool tulad ng Claude ay may sariling terms; responsibilidad mong sumunod sa mga ito.
          </p>
          <h2>4. Paglabag</h2>
          <p>
            Ang paglabag sa lisensya ay maaaring humantong sa pagwawakas ng access at karagdagang aksyon ayon sa batas.
            I-report ang pamimirata sa {supportEmail}.
          </p>
          <h2>5. Walang garantiya ng resulta</h2>
          <p>
            Ang mga produkto ay ibinibigay &quot;as is.&quot; Walang garantiya ng partikular na resulta, kita, o
            compatibility sa lahat ng bersyon ng Claude. Ang mga update, kung mayroon, ay ibinibigay sa mga eligible
            na customer nang walang karagdagang bayad.
          </p>
        </>
      ) : (
        <>
          <p>
            This license applies to every digital product purchased from MasterLabX, including the Claude Skill, the
            bonus Masterprompt, and the full video guide.
          </p>
          <h2>1. Permitted</h2>
          <ul>
            <li>Use the product for your own personal and internal projects.</li>
            <li>Customize the prompts and instructions for your own needs.</li>
            <li>Keep a personal backup copy.</li>
            <li>Use it within projects you are paid for, as long as you do not redistribute or resell the original files.</li>
          </ul>
          <h2>2. Prohibited</h2>
          <ul>
            <li>Reselling, sublicensing, or selling a derivative that contains the original files.</li>
            <li>Redistributing, sharing, or giving access to another person.</li>
            <li>Publicly uploading the files to file-sharing sites, marketplaces, or AI prompt libraries.</li>
            <li>Removing attribution or copyright notices.</li>
            <li>Claiming authorship or ownership of the original product.</li>
          </ul>
          <h2>3. Limitations</h2>
          <p>
            The license is non-exclusive, non-transferable, and limited to the individual purchaser. Third-party tools
            such as Claude have their own terms, which you must follow.
          </p>
          <h2>4. Violations</h2>
          <p>
            Violating this license may result in revoked access and further action permitted by law. Report piracy to{" "}
            {supportEmail}.
          </p>
          <h2>5. No guarantee of results</h2>
          <p>
            Products are provided &quot;as is.&quot; No specific result, income, or compatibility with every Claude
            version is guaranteed. Updates, when available, are provided to eligible customers at no extra charge.
          </p>
        </>
      )}
    </LegalShell>
  );
}
