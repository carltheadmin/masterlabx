"use client";

import { useActionState } from "react";
import { Loader2, Save } from "lucide-react";
import { initialState } from "@/components/ui/form";
import type { FormState } from "@/lib/actions/auth";
import { saveContentAction } from "@/lib/actions/admin-settings";
import type { SiteContent } from "@/lib/types";

type Action = (state: FormState | undefined, formData: FormData) => Promise<FormState>;

export function BilingualField({
  label,
  base,
  en,
  fil,
  textarea = false,
  maxLength = 800,
  help,
}: {
  label: string;
  base: string;
  en: string;
  fil: string;
  textarea?: boolean;
  maxLength?: number;
  help?: string;
}) {
  return (
    <div>
      <label className="label" htmlFor={`${base}En`}>{label}</label>
      <div className="grid-stack gap-2 sm:grid-cols-2">
        <div>
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-faint">English</span>
          {textarea ? (
            <textarea id={`${base}En`} name={`${base}En`} defaultValue={en} maxLength={maxLength} className="field" />
          ) : (
            <input id={`${base}En`} name={`${base}En`} defaultValue={en} maxLength={maxLength} className="field" />
          )}
        </div>
        <div>
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-faint">Filipino</span>
          {textarea ? (
            <textarea name={`${base}Fil`} defaultValue={fil} maxLength={maxLength} className="field" aria-label={`${label} Filipino`} />
          ) : (
            <input name={`${base}Fil`} defaultValue={fil} maxLength={maxLength} className="field" aria-label={`${label} Filipino`} />
          )}
        </div>
      </div>
      {help && <p className="help">{help}</p>}
    </div>
  );
}

function SaveBar({ state, pending }: { state: FormState; pending: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
      <button type="submit" className="btn btn-primary btn-sm" disabled={pending}>
        {pending ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} Save & publish
      </button>
      {state.message && (
        <p role="status" className={`text-[12px] ${state.ok ? "text-emerald-800" : "text-red-700"}`}>
          {state.message}
        </p>
      )}
    </div>
  );
}

export function HomepageContentForm({ content }: { content: SiteContent }) {
  const [state, formAction, pending] = useActionState(saveContentAction as Action, initialState);
  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="section" value="homepage" />
      <BilingualField label="Announcement bar" base="announcement" en={content.announcement.en} fil={content.announcement.fil} maxLength={300} />
      <div className="grid-stack gap-4 md:grid-cols-2">
        <BilingualField label="Hero eyebrow" base="heroEyebrow" en={content.hero.eyebrow.en} fil={content.hero.eyebrow.fil} maxLength={120} />
        <BilingualField label="Highlighted heading words" base="heroTitleHighlight" en={content.hero.titleHighlight.en} fil={content.hero.titleHighlight.fil} maxLength={160} />
      </div>
      <BilingualField label="Hero heading (before the highlighted words)" base="heroTitleTop" en={content.hero.titleTop.en} fil={content.hero.titleTop.fil} maxLength={160} />
      <BilingualField label="Hero description" base="heroDescription" en={content.hero.description.en} fil={content.hero.description.fil} textarea maxLength={800} />
      <div className="grid-stack gap-4 md:grid-cols-3">
        <BilingualField label="Primary button" base="heroPrimary" en={content.hero.primaryLabel.en} fil={content.hero.primaryLabel.fil} maxLength={60} />
        <BilingualField label="Secondary button" base="heroSecondary" en={content.hero.secondaryLabel.en} fil={content.hero.secondaryLabel.fil} maxLength={60} />
        <BilingualField label="Included list title" base="heroIncludedTitle" en={content.hero.includedTitle.en} fil={content.hero.includedTitle.fil} maxLength={120} />
      </div>
      <div className="rounded-xl border border-line bg-ink-2 p-4">
        <h3 className="text-[12.5px] font-semibold text-paper">Featured and latest sections</h3>
        <div className="mt-3 grid-stack gap-4 md:grid-cols-2">
          <BilingualField label="Featured eyebrow" base="featuredEyebrow" en={content.featured.eyebrow.en} fil={content.featured.eyebrow.fil} maxLength={80} />
          <BilingualField label="Featured heading" base="featuredTitle" en={content.featured.title.en} fil={content.featured.title.fil} maxLength={160} />
          <BilingualField label="Featured description" base="featuredDescription" en={content.featured.description.en} fil={content.featured.description.fil} textarea maxLength={400} />
          <BilingualField label="Latest description" base="latestDescription" en={content.latest.description.en} fil={content.latest.description.fil} textarea maxLength={400} />
        </div>
        <div className="mt-3 grid-stack gap-4 md:grid-cols-3">
          <BilingualField label="Latest eyebrow" base="latestEyebrow" en={content.latest.eyebrow.en} fil={content.latest.eyebrow.fil} maxLength={80} />
          <BilingualField label="Latest heading" base="latestTitle" en={content.latest.title.en} fil={content.latest.title.fil} maxLength={160} />
          <div>
            <label className="label" htmlFor="latestLimit">Latest product count</label>
            <input id="latestLimit" name="latestLimit" type="number" min={1} max={12} defaultValue={content.latest.limit} className="field" />
            <label className="mt-2 flex items-center gap-2 text-[12px] text-muted">
              <input type="checkbox" name="latestEnabled" defaultChecked={content.latest.enabled} className="h-4 w-4 accent-[#FF7900]" /> Show Latest Products
            </label>
          </div>
        </div>
      </div>
      <BilingualField label="Footer description" base="footerDescription" en={content.footer.description.en} fil={content.footer.description.fil} textarea maxLength={400} />
      <p className="text-[11px] leading-relaxed text-faint">
        Featured products are chosen on each product&apos;s edit page. Latest Products fills automatically from newly published products.
      </p>
      <SaveBar state={state} pending={pending} />
    </form>
  );
}

export function TrustContentForm({ content }: { content: SiteContent }) {
  const [state, formAction, pending] = useActionState(saveContentAction as Action, initialState);
  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="section" value="trust" />
      <div className="grid-stack gap-4 md:grid-cols-2">
        <div>
          <label className="label" htmlFor="ordersValue">Orders milestone</label>
          <input id="ordersValue" name="ordersValue" defaultValue={content.trust.ordersValue} maxLength={40} className="field" />
          <p className="help">Keep this at your genuine historical figure. Do not inflate it.</p>
        </div>
        <BilingualField label="Orders label" base="ordersLabel" en={content.trust.ordersLabel.en} fil={content.trust.ordersLabel.fil} maxLength={120} />
      </div>

      <div className="rounded-xl border border-line bg-ink-2 p-4">
        <h3 className="text-[12.5px] font-semibold text-paper">Customer rating</h3>
        <p className="mt-1 text-[11px] leading-relaxed text-faint">
          Only show a rating when you can support it with genuine customer feedback. It stays hidden otherwise.
        </p>
        <div className="mt-3 flex flex-wrap gap-4">
          <label className="flex items-center gap-2 text-[12px] text-muted">
            <input type="radio" name="ratingMode" value="hidden" defaultChecked={content.trust.ratingMode !== "confirmed"} className="h-3.5 w-3.5 accent-[#FF7900]" /> Hide rating
          </label>
          <label className="flex items-center gap-2 text-[12px] text-muted">
            <input type="radio" name="ratingMode" value="confirmed" defaultChecked={content.trust.ratingMode === "confirmed"} className="h-3.5 w-3.5 accent-[#FF7900]" /> Show confirmed rating
          </label>
        </div>
        <div className="mt-3 grid-stack gap-4 md:grid-cols-3">
          <div>
            <label className="label" htmlFor="ratingValue">Rating value (e.g. 4.5)</label>
            <input id="ratingValue" name="ratingValue" defaultValue={content.trust.ratingValue} maxLength={10} className="field" placeholder="4.5" />
          </div>
          <BilingualField label="Rating label" base="ratingLabel" en={content.trust.ratingLabel.en} fil={content.trust.ratingLabel.fil} maxLength={120} />
          <div>
            <label className="label" htmlFor="reviewCount">Confirmed review count</label>
            <input id="reviewCount" name="reviewCount" defaultValue={content.trust.reviewCount} maxLength={20} className="field" />
            <p className="help">Leave blank if you cannot support a count.</p>
          </div>
        </div>
      </div>

      <div className="grid-stack gap-4 md:grid-cols-2">
        <div>
          <label className="label" htmlFor="verificationValue">Verification value</label>
          <input id="verificationValue" name="verificationValue" defaultValue={content.trust.verificationValue} maxLength={40} className="field" />
        </div>
        <BilingualField label="Verification label" base="verificationLabel" en={content.trust.verificationLabel.en} fil={content.trust.verificationLabel.fil} maxLength={120} />
        <div>
          <label className="label" htmlFor="filesValue">Included files value</label>
          <input id="filesValue" name="filesValue" defaultValue={content.trust.filesValue} maxLength={40} className="field" />
        </div>
        <BilingualField label="Included files label" base="filesLabel" en={content.trust.filesLabel.en} fil={content.trust.filesLabel.fil} maxLength={120} />
      </div>
      <BilingualField label="Statistics note" base="trustNote" en={content.trust.note.en} fil={content.trust.note.fil} textarea maxLength={600} />
      <SaveBar state={state} pending={pending} />
    </form>
  );
}

export function HowContentForm({ content }: { content: SiteContent }) {
  const [state, formAction, pending] = useActionState(saveContentAction as Action, initialState);
  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="section" value="how-it-works" />
      <div className="grid-stack gap-4 md:grid-cols-2">
        <BilingualField label="How It Works heading" base="howTitle" en={content.howItWorks.title.en} fil={content.howItWorks.title.fil} maxLength={160} />
        <BilingualField label="How It Works intro" base="howDescription" en={content.howItWorks.description.en} fil={content.howItWorks.description.fil} textarea maxLength={500} />
      </div>
      <div className="space-y-3">
        <h3 className="text-[12.5px] font-semibold text-paper">Eight ordering steps</h3>
        {content.howItWorks.steps.map((step, index) => (
          <div key={index} className="rounded-xl border border-line bg-ink-2 p-3">
            <p className="mb-2 text-[10.5px] font-bold uppercase tracking-wider text-orange-light">Step {index + 1}</p>
            <BilingualField label={`Step ${index + 1} title`} base={`step${index}Title`} en={step.title.en} fil={step.title.fil} maxLength={120} />
            <div className="mt-2">
              <BilingualField label={`Step ${index + 1} description`} base={`step${index}Body`} en={step.body.en} fil={step.body.fil} textarea maxLength={500} />
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-3">
        <h3 className="text-[12.5px] font-semibold text-paper">Why Choose KitHaus</h3>
        {content.why.items.map((item, index) => (
          <div key={index} className="rounded-xl border border-line bg-ink-2 p-3">
            <BilingualField label={`Card ${index + 1} title`} base={`why${index}Title`} en={item.title.en} fil={item.title.fil} maxLength={120} />
            <div className="mt-2">
              <BilingualField label={`Card ${index + 1} description`} base={`why${index}Body`} en={item.body.en} fil={item.body.fil} textarea maxLength={400} />
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-3">
        <h3 className="text-[12.5px] font-semibold text-paper">Bonus section</h3>
        <div className="grid-stack gap-4 md:grid-cols-2">
          <BilingualField label="Bonus heading" base="bonusTitle" en={content.bonuses.title.en} fil={content.bonuses.title.fil} maxLength={160} />
          <BilingualField label="Bonus intro" base="bonusDescription" en={content.bonuses.description.en} fil={content.bonuses.description.fil} textarea maxLength={500} />
        </div>
        {content.bonuses.items.map((item, index) => (
          <div key={item.number} className="rounded-xl border border-line bg-ink-2 p-3">
            <BilingualField label={`Bonus ${item.number} title`} base={`bonus${index}Title`} en={item.title.en} fil={item.title.fil} maxLength={120} />
            <div className="mt-2">
              <BilingualField label={`Bonus ${item.number} description`} base={`bonus${index}Body`} en={item.body.en} fil={item.body.fil} textarea maxLength={500} />
            </div>
          </div>
        ))}
      </div>
      <SaveBar state={state} pending={pending} />
    </form>
  );
}

export function ContactContentForm({ content }: { content: SiteContent }) {
  const [state, formAction, pending] = useActionState(saveContentAction as Action, initialState);
  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="section" value="contact" />
      <BilingualField label="Homepage contact heading" base="contactTitle" en={content.contact.title.en} fil={content.contact.title.fil} maxLength={160} />
      <BilingualField label="Homepage contact description" base="contactDescription" en={content.contact.description.en} fil={content.contact.description.fil} textarea maxLength={500} />
      <BilingualField label="Support response note" base="contactNote" en={content.contact.responseNote.en} fil={content.contact.responseNote.fil} textarea maxLength={400} />
      <div className="grid-stack gap-4 md:grid-cols-2">
        <BilingualField label="Contact page heading" base="contactPageTitle" en={content.contactPage.title.en} fil={content.contactPage.title.fil} maxLength={160} />
        <BilingualField label="Contact page intro" base="contactPageDescription" en={content.contactPage.description.en} fil={content.contactPage.description.fil} textarea maxLength={500} />
        <BilingualField label="Discord card body" base="contactDiscordBody" en={content.contactPage.discordBody.en} fil={content.contactPage.discordBody.fil} textarea maxLength={400} />
        <BilingualField label="Email card body" base="contactEmailBody" en={content.contactPage.emailBody.en} fil={content.contactPage.emailBody.fil} textarea maxLength={400} />
      </div>
      <p className="text-[11px] leading-relaxed text-faint">
        The support email and Discord URL live in General Settings so every page and legal document stays consistent.
      </p>
      <SaveBar state={state} pending={pending} />
    </form>
  );
}

export function LegalContentForm({ content }: { content: SiteContent }) {
  const [state, formAction, pending] = useActionState(saveContentAction as Action, initialState);
  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="section" value="legal" />
      <div className="grid-stack gap-4 md:grid-cols-2">
        <div>
          <label className="label" htmlFor="businessName">Registered business name</label>
          <input id="businessName" name="businessName" defaultValue={content.legal.businessName} maxLength={160} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="jurisdiction">Jurisdiction</label>
          <input id="jurisdiction" name="jurisdiction" defaultValue={content.legal.jurisdiction} maxLength={120} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="registeredAddress">Registered address</label>
          <input id="registeredAddress" name="registeredAddress" defaultValue={content.legal.registeredAddress} maxLength={240} className="field" />
        </div>
        <div>
          <label className="label" htmlFor="effectiveDate">Effective date</label>
          <input id="effectiveDate" name="effectiveDate" type="date" defaultValue={content.legal.effectiveDate} className="field" />
        </div>
        <div className="md:col-span-2">
          <label className="label" htmlFor="refundWindowNote">Statutory refund window note</label>
          <input id="refundWindowNote" name="refundWindowNote" defaultValue={content.legal.refundWindowNote} maxLength={240} className="field" />
        </div>
      </div>
      <p className="rounded-lg border border-line bg-ink-2 px-3 py-2 text-[11px] leading-relaxed text-faint">
        Leave anything you cannot verify in square brackets. These fields are placeholders, not legal advice — have a qualified professional review the final documents.
      </p>
      <SaveBar state={state} pending={pending} />
    </form>
  );
}
