import { ProductCard } from "@/components/site/product-card";
import { ProductDetail } from "@/components/site/product-detail";
import { StoreBrowser } from "@/components/site/store-browser";
import { OrderCard } from "@/components/account/order-card";
import {
  Hero,
  TrustBand,
  FeaturedProducts,
  LatestProducts,
  TrendingNiches,
  BonusSection,
  HowItWorks,
  WhyChooseUs,
  FaqPreview,
} from "@/components/site/home-sections";
import { defaultContent } from "@/content/defaults";
import { requireFixtureAccess } from "@/app/qa-fixture/guard";
import type { Category, Order, Product } from "@/lib/types";

/**
 * QA-only route (not linked anywhere) that renders every storefront surface with
 * the most hostile content the admin console can produce: a 63-character name,
 * tagline, description and list item with no spaces at all. Real pages render
 * the same components, so this is the mobile-overflow regression fixture.
 */
const TOKEN = "sgsgymtmytmtymtymtymtymtymtymtymtymtymtymtymtymtymtymtymtymtymy";

const product = {
  id: "67c5b61f-1772-4d1c-93ad-0b28eec65be6",
  slug: TOKEN,
  name: TOKEN,
  name_fil: null,
  short_desc: TOKEN,
  short_desc_fil: null,
  full_desc: TOKEN,
  full_desc_fil: null,
  features: [TOKEN],
  features_fil: [],
  benefits: [TOKEN],
  benefits_fil: [],
  price_php: 61,
  price_usd: 1,
  is_free: false,
  is_featured: true,
  is_new: true,
  banner_path: null,
  banner_alt: null,
  sample_video_url: null,
  sample_video_path: "sample-video/67c5b61f-1772-4d1c-93ad-0b28eec65be6/preview.mp4",
  sample_video_mime: "video/mp4",
  sample_video_size: 1048576,
  sample_video_title: "drhgrdhrgg",
  requires_skill_note: TOKEN,
  published_at: "2026-12-09T00:00:00Z",
  created_at: "2026-12-09T00:00:00Z",
  categories: {
    id: "c",
    slug: "writing-content",
    name_en: "Writing & Content",
    name_fil: null,
    description_en: "Drafting, editing, and content production workflows.",
    description_fil: null,
    is_trending: true,
  },
} as unknown as Product;

const category = {
  id: "c",
  slug: "writing-content",
  name_en: "Writing & Content",
  name_fil: null,
  description_en: "Drafting, editing, and content production workflows.",
  description_fil: null,
  is_trending: true,
} as unknown as Category;

const order = {
  id: "o1",
  order_code: "MLX-2026-0001",
  product_id: product.id,
  product_name: TOKEN,
  amount_expected: 61,
  amount_paid: 61,
  currency: "PHP",
  payment_method: "gcash",
  status: "pending",
  created_at: "2026-12-09T00:00:00Z",
  receipts: [],
  products: { name: TOKEN },
} as unknown as Order;

export default function Fixture() {
  requireFixtureAccess();
  const content = defaultContent;
  return (
    <main>
      <Hero locale="en" content={content} featured={[product]} />
      <TrustBand locale="en" content={content} />
      <FeaturedProducts locale="en" content={content} products={[product]} />
      <LatestProducts locale="en" content={content} products={[product]} />
      <TrendingNiches locale="en" content={content} categories={[category]} />
      <BonusSection locale="en" content={content} />
      <HowItWorks locale="en" content={content} />
      <WhyChooseUs locale="en" content={content} />
      <FaqPreview locale="en" content={content} faqs={[]} />
      <section className="section" id="fixcard">
        <div className="container-x">
          <ProductCard product={product} locale="en" />
        </div>
      </section>
      <section className="section" id="fixstore">
        <div className="container-x">
          <StoreBrowser
            products={[product]}
            categories={[category]}
            locale="en"
            initialCategory="all"
            initialSort="newest"
          />
        </div>
      </section>
      <div id="fixdetail">
        <ProductDetail product={product} locale="en" related={[product]} authenticated={false} />
      </div>
      <section className="section" id="fixorder">
        <div className="container-x">
          <OrderCard order={order} locale="en" />
        </div>
      </section>
    </main>
  );
}
