import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { getSiteContent } from "@/lib/settings";
import {
  ContactContentForm, HomepageContentForm, HowContentForm, LegalContentForm, TrustContentForm,
} from "@/components/admin/content-forms";

export const metadata = { title: "Website Content · Admin" };

const tabs = [
  { key: "homepage", label: "Homepage" },
  { key: "how", label: "How It Works & Why Us" },
  { key: "trust", label: "Statistics" },
  { key: "contact", label: "Contact" },
  { key: "legal", label: "Legal details" },
];

export default async function AdminContentPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const params = await searchParams;
  const tab = tabs.some((item) => item.key === params.tab) ? params.tab! : "homepage";
  const content = await getSiteContent();

  return (
    <div>
      <AdminPageHeader
        title="Website content"
        description="Edit the live copy in English and Filipino. Each tab saves only its own sections and keeps everything else intact."
      />
      <div className="mb-4 flex flex-wrap gap-1.5">
        {tabs.map((item) => (
          <Link
            key={item.key}
            href={`/admin/content?tab=${item.key}`}
            className={`rounded-full border px-3 py-1.5 text-[11.5px] font-semibold ${
              tab === item.key ? "border-purple-bright bg-[rgba(112,40,232,0.16)] text-white" : "border-line text-muted hover:text-white"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="card p-5">
        {tab === "homepage" && <HomepageContentForm content={content} />}
        {tab === "how" && <HowContentForm content={content} />}
        {tab === "trust" && <TrustContentForm content={content} />}
        {tab === "contact" && <ContactContentForm content={content} />}
        {tab === "legal" && <LegalContentForm content={content} />}
      </div>

      <p className="mt-3 text-[11px] text-faint">
        FAQ copy is edited in the <Link href="/admin/faqs" className="link">FAQ Manager</Link>.
      </p>
    </div>
  );
}
