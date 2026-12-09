import { ProductForm } from "@/components/admin/product-form";
import { FaqManager } from "@/components/admin/entity-forms";
import { GeneralSettingsForm } from "@/components/admin/general-settings-form";
import { ProfileSettingsForm, ResendVerification } from "@/components/account/settings-forms";
import { requireFixtureAccess } from "@/app/qa-fixture/guard";
import type { Category, Faq, Product } from "@/lib/types";

const TOKEN = "sgsgymtmytmtymtymtymtymtymtymtymtymtymtymtymtymtymtymtymtymtymy";

const product = { id: TOKEN, slug: TOKEN, name: TOKEN, short_desc: TOKEN, full_desc: TOKEN,
  price_usd: 1, price_php: 61, is_free: false, is_featured: true, is_new: true,
  features: [TOKEN], benefits: [TOKEN], status: "published", requires_skill_note: TOKEN,
  sample_video_title: TOKEN, sample_video_url: "https://youtu.be/aaaaaaaaaaa" } as unknown as Product;

const category = { id: TOKEN, slug: TOKEN, name_en: TOKEN, description_en: TOKEN, is_active: true, sort_order: 1 } as unknown as Category;
const faq = { id: TOKEN, question_en: TOKEN, answer_en: TOKEN, category: "general", is_published: true, sort_order: 1 } as unknown as Faq;

export default function AdminFixture() {
  requireFixtureAccess();
  return (
    <div className="min-h-screen bg-shell">
      <main className="mx-auto max-w-[1240px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div id="fixprodform"><ProductForm mode="edit" product={product} categories={[category]} /></div>
        <div id="fixfaq" className="mt-8"><FaqManager faqs={[faq]} /></div>
        <div id="fixsettings" className="mt-8">
          <GeneralSettingsForm
            settings={{
              storeName: TOKEN,
              supportEmail: "owner@example.com",
              discordUrl: "https://discord.gg/x",
              maintenanceNote: { en: TOKEN, fil: TOKEN },
              enabledLocales: ["en", "fil"],
            }}
          />
        </div>
        <div id="fixprofile" className="mt-8">
          <ProfileSettingsForm
            locale="en"
            profile={{ fullName: TOKEN, country: "PH", locale: "en" }}
            email="owner@example.com"
            verified={false}
          />
        </div>
        <div id="fixverify" className="mt-8"><ResendVerification locale="en" email="owner@example.com" /></div>
      </main>
    </div>
  );
}
