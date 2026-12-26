"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, BadgeCheck, BookOpen, Check, ChevronLeft, ChevronRight, Compass, Download, LockKeyhole, Search, ShieldCheck, Sparkles, Zap } from "lucide-react";
import type { Category, Faq, Product } from "@/lib/types";
import type { Locale } from "@/lib/i18n";
import { EmptyProducts, ProductBanner, ProductCard } from "@/components/site/product-card";
import { FaqAccordion } from "@/components/site/faq-accordion";
import { Logo } from "@/components/site/logo";

const tabs = ["All", "Free", "Paid", "New", "Coming Soon"] as const;
type ProductTab = (typeof tabs)[number];

function productCategory(product: Product, locale: Locale) {
  if (product.categories) return locale === "fil" && product.categories.name_fil ? product.categories.name_fil : product.categories.name_en;
  return product.category ?? (locale === "fil" ? "Workflow" : "Workflow");
}

function selectedName(product: Product, locale: Locale) {
  return locale === "fil" && product.name_fil ? product.name_fil : product.name;
}

export function MarketplaceHome({
  products,
  categories,
  locale,
  ownership = {},
  faqs = [],
  children,
}: {
  products: Product[];
  categories: Category[];
  locale: Locale;
  ownership?: Record<string, string>;
  faqs?: Faq[];
  children?: ReactNode;
}) {
  const [tab, setTab] = useState<ProductTab>("All");
  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState("");
  const [slide, setSlide] = useState(0);
  const featured = useMemo(() => products.filter((product) => product.is_featured && product.status === "published"), [products]);
  const liveProducts = useMemo(() => products.filter((product) => product.status === "published"), [products]);
  const comingSoon = useMemo(() => products.filter((product) => product.status === "coming_soon"), [products]);
  const carouselItems = featured.length ? featured.slice(0, 5) : liveProducts.slice(0, 5);
  const currentSlide = carouselItems[slide] ?? null;

  const filteredProducts = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    return products.filter((product) => {
      if (tab === "Free" && !product.is_free) return false;
      if (tab === "Paid" && (product.is_free || product.status !== "published")) return false;
      if (tab === "New" && (!product.is_new || product.status !== "published")) return false;
      if (tab === "Coming Soon" && product.status !== "coming_soon") return false;
      if (tab !== "Coming Soon" && product.status === "coming_soon" && tab !== "All") return false;
      if (category !== "all" && product.categories?.slug !== category) return false;
      if (normalizedQuery) {
        const searchable = [product.name, product.name_fil, product.short_desc, product.short_desc_fil, productCategory(product, locale)]
          .join(" ").toLocaleLowerCase();
        if (!searchable.includes(normalizedQuery)) return false;
      }
      return true;
    });
  }, [category, locale, products, query, tab]);

  const newProducts = filteredProducts.filter((product) => product.status === "published" && product.is_new).slice(0, 4);
  const popularProducts = filteredProducts.filter((product) => product.status === "published" && product.sales_count > 0)
    .sort((a, b) => b.sales_count - a.sales_count).slice(0, 4);
  const soonProducts = filteredProducts.filter((product) => product.status === "coming_soon");
  const setSelectedTab = (nextTab: ProductTab) => { setTab(nextTab); setCategory("all"); };
  const moveSlide = (direction: -1 | 1) => {
    if (carouselItems.length < 2) return;
    setSlide((current) => (current + direction + carouselItems.length) % carouselItems.length);
  };

  return (
    <div className="pb-16 md:pb-0">
      <section className="relative isolate overflow-hidden border-b border-line/70">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="grid-bg absolute inset-0 opacity-70" />
          <div className="absolute -right-24 -top-40 h-[520px] w-[520px] rounded-full opacity-35 blur-[140px]" style={{ background: "radial-gradient(circle, rgba(184,148,62,0.42), transparent 68%)" }} />
          <div className="absolute -bottom-64 left-[-10%] h-[440px] w-[440px] rounded-full opacity-20 blur-[130px]" style={{ background: "radial-gradient(circle, rgba(232,198,106,0.32), transparent 70%)" }} />
        </div>
        <div className="container-x relative grid-stack items-center gap-10 py-11 sm:py-14 lg:grid-cols-[1fr_0.92fr] lg:gap-16 lg:py-20">
          <div className="max-w-[650px]">
            <p className="eyebrow flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-orange-bright" /> {locale === "fil" ? "FlowSkill · Claude Skills" : "FlowSkill · Claude Skills Marketplace"}</p>
            <h1 className="mt-5 text-[clamp(2.1rem,5.3vw,4.55rem)] font-semibold leading-[1.04] tracking-[-0.055em] text-paper">
              {locale === "fil" ? "Mga skill para sa mas maayos na trabaho." : "Discover Claude Skills that make work flow."}
            </h1>
            <p className="mt-5 max-w-[550px] text-[14px] leading-relaxed text-muted sm:text-[16px]">
              {locale === "fil" ? "Mga praktikal na Claude AI Skill na ginawa para makatulong sa mga paulit-ulit na gawain, ideya, at workflow." : "Explore practical Claude AI Skills built around real tasks—from clearer writing to repeatable workflows. Pick a Skill, add it to Claude, and get moving."}
            </p>
            <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              <a href="#discover" className="btn btn-primary btn-lg justify-center sm:justify-start">{locale === "fil" ? "Tuklasin ang Store" : "Explore Store"} <ArrowRight size={15} /></a>
              <Link href="/how-it-works" className="btn btn-secondary btn-lg justify-center sm:justify-start">{locale === "fil" ? "Paano ito gumagana" : "Learn How It Works"} <ArrowUpRight size={14} /></Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-[11.5px] text-faint">
              {[locale === "fil" ? "Claude AI Skills lang" : "Claude AI Skills only", locale === "fil" ? "Pribadong bayad" : "Secure checkout", locale === "fil" ? "Manu-manong pagsusuri" : "Manual payment review"].map((text) => <span key={text} className="inline-flex items-center gap-1.5"><Check size={12} className="text-orange-light" /> {text}</span>)}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[590px]">
            <div aria-hidden className="absolute -inset-5 rounded-[32px] opacity-60 blur-2xl" style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(184,148,62,0.24), transparent 70%)" }} />
            <div className="relative overflow-hidden rounded-[22px] border border-line-strong/80 bg-card shadow-[0_36px_90px_-46px_rgba(184,148,62,0.4)]">
              <div className="flex items-center justify-between border-b border-line/70 bg-ink-2/75 px-4 py-3.5 sm:px-5">
                <div className="flex items-center gap-2.5"><Logo height={13} /><span className="h-4 w-px bg-line-strong" /><span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-faint">Skill workspace</span></div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-orange/25 bg-orange/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.12em] text-orange-light"><Sparkles size={10} /> Ready to use</span>
              </div>
              <div className="grid-stack gap-0 sm:grid-cols-[0.72fr_1.28fr]">
                <div className="border-b border-line/70 bg-ink-2/45 p-3.5 sm:border-b-0 sm:border-r sm:p-4">
                  <p className="px-1 text-[9px] font-bold uppercase tracking-[0.14em] text-faint">Skill library</p>
                  <div className="mt-2 space-y-1.5">
                    {(liveProducts.slice(0, 3).length ? liveProducts.slice(0, 3) : [null, null, null]).map((product, index) => (
                      <div key={product?.id ?? `item-${index}`} className={`flex items-center gap-2 rounded-lg border px-2 py-2 ${index === 0 ? "border-orange/25 bg-orange/10" : "border-transparent bg-transparent"}`}>
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line bg-card text-orange-light"><BookOpen size={12} /></span>
                        <span className="min-w-0"><span className="block truncate text-[10px] font-semibold text-paper">{product ? selectedName(product, locale) : ["Writing assistant", "Research helper", "Workflow planner"][index]}</span><span className="block text-[9px] text-faint">{product ? productCategory(product, locale) : "Claude Skill"}</span></span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 rounded-lg border border-line/70 bg-card p-2.5"><p className="text-[9px] font-semibold text-faint">Compatibility</p><p className="mt-1 text-[10px] leading-relaxed text-muted">Claude AI · add a Skill file to your workflow</p></div>
                </div>
                <div className="p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-3"><span className="badge badge-orange"><Zap size={9} /> Claude Skill</span><span className="text-[9px] text-faint">Obsidian Gold collection</span></div>
                  <h2 className="mt-4 text-[19px] font-semibold leading-tight tracking-[-0.03em] text-paper sm:text-[23px]">{currentSlide ? selectedName(currentSlide, locale) : "A clearer way to get work done"}</h2>
                  <p className="mt-2 line-clamp-2 text-[11.5px] leading-relaxed text-muted">{currentSlide ? (locale === "fil" && currentSlide.short_desc_fil ? currentSlide.short_desc_fil : currentSlide.short_desc) : "Purpose-built instructions that help Claude follow a repeatable task workflow."}</p>
                  <div className="mt-4 rounded-xl border border-line bg-ink-2 p-3.5">
                    <div className="flex items-center gap-2 text-[9.5px] font-bold uppercase tracking-[0.11em] text-orange-light"><LockKeyhole size={11} /> Skill instructions</div>
                    <div className="mt-3 space-y-2"><div className="h-1.5 w-[92%] rounded bg-paper/10" /><div className="h-1.5 w-[76%] rounded bg-paper/10" /><div className="h-1.5 w-[84%] rounded bg-paper/10" /></div>
                    <div className="mt-3 flex items-center gap-2 rounded-lg border border-line/70 bg-card px-2.5 py-2"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /><span className="text-[9px] text-faint">{currentSlide ? productCategory(currentSlide, locale) : "Task-focused · reusable · clear"}</span></div>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-3"><span className="text-[10px] text-faint">Explore curated Skills</span><a href="#discover" className="btn btn-primary btn-sm">Browse <ArrowRight size={11} /></a></div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-3 -left-3 hidden items-center gap-2 rounded-xl border border-line-strong bg-ink-2 px-3 py-2 shadow-xl sm:flex"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange/12 text-orange-light"><ShieldCheck size={14} /></span><span><b className="block text-[10px] text-paper">Reviewed checkout</b><small className="text-[9px] text-faint">Manual payment verification</small></span></div>
          </div>
        </div>
      </section>

      <section id="discover" className="scroll-mt-28 border-b border-line/70 bg-ink-2/40">
        <nav className="container-x flex gap-6 overflow-x-auto whitespace-nowrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Product filters">
          {tabs.map((item) => <button key={item} type="button" onClick={() => setSelectedTab(item)} aria-pressed={tab === item} className={`relative shrink-0 py-3.5 text-[12.5px] font-semibold transition-colors ${tab === item ? "text-orange-light" : "text-muted hover:text-paper"}`}>{locale === "fil" ? ({"All":"Lahat","Free":"Libre","Paid":"Bayad","New":"Bago","Coming Soon":"Paparating"} as Record<string,string>)[item] : item}{tab === item && <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-orange" />}</button>)}
        </nav>
      </section>

      <div className="container-x max-w-[1240px] py-8 sm:py-10">
        <section aria-label="Featured Skill">
          {currentSlide ? <div className="relative isolate overflow-hidden rounded-2xl border border-line-strong/70 bg-card shadow-[0_22px_70px_-48px_rgba(184,148,62,0.45)]">
            <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_80%_10%,rgba(184,148,62,0.18),transparent_58%)]" />
            <div className="grid-stack lg:grid-cols-[1.05fr_0.95fr]">
              <Link href={`/product/${currentSlide.slug}`} className="group relative block aspect-[16/9] overflow-hidden bg-elevated lg:aspect-auto lg:min-h-[300px]">
                {currentSlide.banner_path ? <ProductBanner path={currentSlide.banner_path} alt={currentSlide.banner_alt || currentSlide.name} /> : <div className="flex h-full items-center justify-center"><Logo height={25} /></div>}
                <span className="badge badge-orange absolute left-4 top-4"><Sparkles size={10} /> Featured Skill</span>
              </Link>
              <div className="flex min-w-0 flex-col justify-center p-5 sm:p-7 lg:p-9">
                <p className="eyebrow text-[9px]">{productCategory(currentSlide, locale)} · Selected Skill</p>
                <h2 className="mt-3 text-[clamp(1.35rem,3.1vw,2rem)] font-semibold leading-tight tracking-[-0.04em] text-paper">{selectedName(currentSlide, locale)}</h2>
                <p className="mt-3 line-clamp-3 text-[13px] leading-relaxed text-muted">{locale === "fil" && currentSlide.short_desc_fil ? currentSlide.short_desc_fil : currentSlide.short_desc}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">{currentSlide.is_new && <span className="badge badge-neutral">New</span>}<span className={currentSlide.is_free ? "badge badge-success" : "badge badge-orange"}>{currentSlide.is_free ? "Free" : "Available now"}</span></div>
                <div className="mt-5 flex items-center justify-between gap-3"><span className="font-[family-name:var(--font-display)] text-[20px] font-bold text-paper">{currentSlide.is_free ? "Free" : currentSlide.price_php !== null ? `₱${Number(currentSlide.price_php).toLocaleString("en-PH")}` : `$${Number(currentSlide.price_usd).toFixed(2)}`}</span><div className="flex gap-1.5">{carouselItems.length > 1 && <><button type="button" onClick={() => moveSlide(-1)} className="btn btn-secondary btn-sm !px-2.5" aria-label="Previous featured product"><ChevronLeft size={14} /></button><button type="button" onClick={() => moveSlide(1)} className="btn btn-secondary btn-sm !px-2.5" aria-label="Next featured product"><ChevronRight size={14} /></button></>}<Link href={`/product/${currentSlide.slug}`} className="btn btn-primary btn-sm">Explore Skill <ArrowRight size={12} /></Link></div></div>
              </div>
            </div>
          </div> : <div className="rounded-2xl border border-line bg-card px-5 py-6 text-center sm:px-8"><Sparkles size={18} className="mx-auto text-orange-light" /><h2 className="mt-3 text-[17px] text-paper">{locale === "fil" ? "Tuklasin ang Claude Skills" : "Discover Claude Skills"}</h2><p className="mt-1 text-[12px] text-muted">{locale === "fil" ? "Bumalik sa lalong madaling panahon para sa mga bagong release." : "New Skills will appear here as they are published."}</p></div>}
        </section>

        <section className="mt-7" aria-label="Browse by category">
          <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-[13px] font-bold text-paper">{locale === "fil" ? "Pumili ng kategorya" : "Browse by category"}</h2><span className="text-[10px] text-faint">Swipe to explore</span></div>
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:-mx-7 sm:px-7 lg:mx-0 lg:px-0">
            <button type="button" onClick={() => setCategory("all")} aria-pressed={category === "all"} className="chip shrink-0" data-active={category === "all"}>{locale === "fil" ? "Lahat" : "All Skills"}</button>
            {categories.map((item) => <button key={item.id} type="button" onClick={() => setCategory(item.slug)} aria-pressed={category === item.slug} className="chip shrink-0" data-active={category === item.slug}>{locale === "fil" && item.name_fil ? item.name_fil : item.name_en}</button>)}
          </div>
        </section>

        <section className="mt-8" aria-labelledby="discover-title">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"><div><p className="eyebrow text-[9px]">Curated workflows</p><h2 id="discover-title" className="mt-2 text-[21px] tracking-[-0.035em] text-paper sm:text-[25px]">{tab === "Coming Soon" ? "Coming Soon" : "Explore the Skills marketplace"}</h2></div><label className="relative block w-full sm:max-w-[290px]"><Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-faint" /><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={locale === "fil" ? "Maghanap ng Skill..." : "Search Claude Skills..."} className="field w-full !py-2.5 !pl-9 text-[12px]" aria-label="Search Claude Skills" /></label></div>
          <div className="mt-3 flex items-center justify-between text-[10.5px] text-faint" aria-live="polite"><span>{filteredProducts.length} {filteredProducts.length === 1 ? "Skill" : "Skills"}</span>{category !== "all" && <button type="button" onClick={() => setCategory("all")} className="text-orange-light hover:text-paper">Clear category</button>}</div>

          {newProducts.length > 0 && tab !== "Coming Soon" && <ProductRow title="New Releases" products={newProducts} locale={locale} ownership={ownership} />}
          {popularProducts.length > 0 && tab === "All" && category === "all" && !query && <ProductRow title="Most Popular" products={popularProducts} locale={locale} ownership={ownership} />}
          {soonProducts.length > 0 && tab === "All" && category === "all" && !query && <ProductRow title="Coming Soon" products={soonProducts.slice(0, 4)} locale={locale} ownership={ownership} />}

          {filteredProducts.length ? <div className="mt-5"><div className="mb-3 flex items-center justify-between"><h3 className="text-[14px] font-bold text-paper">{tab === "Coming Soon" ? "Upcoming Skills" : "All Skills"}</h3><span className="text-[10px] text-faint">{filteredProducts.length} available</span></div><div className="grid-stack gap-3 sm:grid-cols-2 xl:grid-cols-3">{filteredProducts.map((product) => <ProductCard key={product.id} product={product} locale={locale} ownedOrderId={ownership[product.id]} />)}</div></div> : products.length === 0 ? <div className="mt-5"><EmptyProducts locale={locale} /></div> : <div className="mt-5 rounded-xl border border-line bg-card px-5 py-10 text-center"><Search size={18} className="mx-auto text-orange-light" /><p className="mt-3 text-[14px] font-semibold text-paper">No matching Skills found</p><p className="mt-1 text-[12px] text-muted">Try another category, search, or filter.</p><button type="button" onClick={() => { setTab("All"); setCategory("all"); setQuery(""); }} className="btn btn-secondary btn-sm mt-4">Reset filters</button></div>}
        </section>

        {categories.length > 0 && <section className="mt-12" aria-labelledby="collections-title"><div className="flex items-end justify-between gap-4"><div><p className="eyebrow text-[9px]">Curated collections</p><h2 id="collections-title" className="mt-2 text-[20px] text-paper">Find a workflow to improve</h2></div><Link href="/store" className="hidden items-center gap-1 text-[11.5px] font-semibold text-orange-light sm:flex">All Skills <ArrowRight size={12} /></Link></div><div className="mt-4 grid-stack gap-3 sm:grid-cols-2 lg:grid-cols-3">{categories.slice(0, 6).map((item, index) => { const count = products.filter((product) => product.categories?.slug === item.slug).length; return <button key={item.id} type="button" onClick={() => { setCategory(item.slug); setTab("All"); document.getElementById("discover")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className="group flex items-center gap-3 rounded-xl border border-line bg-card p-4 text-left transition-colors hover:border-line-strong"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange/25 bg-orange/10 text-orange-light"><Compass size={17} /></span><span className="min-w-0 flex-1"><span className="block truncate text-[12.5px] font-semibold text-paper">{locale === "fil" && item.name_fil ? item.name_fil : item.name_en}</span><span className="mt-0.5 block text-[10.5px] text-faint">{count} {count === 1 ? "Skill" : "Skills"}</span></span><ArrowUpRight size={14} className="text-faint transition-colors group-hover:text-orange-light" /></button>; })}</div></section>}

        <section className="mt-12 overflow-hidden rounded-2xl border border-line bg-ink-2 p-5 sm:p-7" aria-labelledby="how-it-works-title">
          <div className="max-w-2xl"><p className="eyebrow text-[9px]">Simple, secure, straightforward</p><h2 id="how-it-works-title" className="mt-2 text-[21px] tracking-[-0.035em] text-paper">How it works</h2><p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">From finding a useful Skill to adding it to your Claude workflow.</p></div>
          <ol className="relative mt-6 grid-stack gap-4 sm:grid-cols-3 sm:gap-3">
            {[{n:"01",icon:Compass,title:"Browse Skills",body:"Find a practical Claude AI Skill for a task or workflow you want to improve."},{n:"02",icon:ShieldCheck,title:"Purchase securely",body:"Complete checkout and submit your receipt. Our admin verifies payment manually."},{n:"03",icon:Download,title:"Access your files",body:"After approval and delivery, revisit your order and download the Skill files again anytime."}].map((step,index) => <li key={step.n} className="relative rounded-xl border border-line bg-card p-4 sm:p-4"><div className="flex items-center gap-3"><span className="flex h-9 w-9 items-center justify-center rounded-lg border border-orange/25 bg-orange/10 text-orange-light"><step.icon size={16} /></span><span className="text-[10px] font-bold tracking-[0.12em] text-orange-light">STEP {step.n}</span></div><h3 className="mt-3 text-[14px] font-semibold text-paper">{step.title}</h3><p className="mt-1 text-[11.5px] leading-relaxed text-muted">{step.body}</p>{index < 2 && <span aria-hidden className="absolute -right-3 top-8 z-10 hidden h-px w-6 bg-gradient-to-r from-orange/50 to-transparent sm:block" />}</li>)}
          </ol>
        </section>

        <section className="mt-10 grid-stack gap-4 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="rounded-2xl border border-line bg-card p-5 sm:p-6"><p className="eyebrow text-[9px]">Why FlowSkill</p><h2 className="mt-2 text-[20px] text-paper">Useful by design.</h2><p className="mt-2 text-[12.5px] leading-relaxed text-muted">Focused Skills, clear product details, and a real person reviewing each paid receipt.</p><ul className="mt-4 space-y-2.5">{[{icon:Sparkles,text:"Task-focused Claude AI Skills"},{icon:BadgeCheck,text:"Clear features and compatibility notes"},{icon:ShieldCheck,text:"Manual review before delivery"}].map((item) => <li key={item.text} className="flex items-center gap-2.5 text-[11.5px] text-muted"><item.icon size={14} className="text-orange-light" /> {item.text}</li>)}</ul></div>
          {faqs.length > 0 && <div className="rounded-2xl border border-line bg-card p-5 sm:p-6"><div className="mb-3"><p className="eyebrow text-[9px]">Common questions</p><h2 className="mt-2 text-[20px] text-paper">Frequently asked questions</h2></div><FaqAccordion faqs={faqs} locale={locale} /><Link href="/faq" className="mt-4 inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-orange-light">More answers <ArrowRight size={12} /></Link></div>}
        </section>

        {children}

        <section className="mt-10 flex flex-col gap-4 rounded-2xl border border-orange/25 bg-[radial-gradient(ellipse_at_85%_50%,rgba(184,148,62,0.15),transparent_55%)] bg-card p-5 sm:flex-row sm:items-center sm:justify-between sm:p-7"><div><p className="eyebrow text-[9px]">Build a better workflow</p><h2 className="mt-2 text-[20px] text-paper">Find your next Claude Skill.</h2><p className="mt-1 text-[12px] text-muted">Explore practical tools made for real work.</p></div><a href="#discover" className="btn btn-primary btn-lg">Explore Store <ArrowRight size={14} /></a></section>
      </div>
    </div>
  );
}

function ProductRow({ title, products, locale, ownership }: { title: string; products: Product[]; locale: Locale; ownership: Record<string, string> }) {
  return <section className="mt-6" aria-label={title}><div className="mb-3 flex items-center justify-between"><h3 className="text-[14px] font-bold text-paper">{title}</h3><span className="text-[10px] text-faint">{products.length} Skills</span></div><div className="grid-stack gap-3 sm:grid-cols-2 xl:grid-cols-4">{products.map((product) => <ProductCard key={product.id} product={product} locale={locale} ownedOrderId={ownership[product.id]} />)}</div></section>;
}
