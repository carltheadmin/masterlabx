"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, LayoutDashboard, Menu, Search, Sparkles, UserRound, X } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { Logo } from "@/components/site/logo";
import { LanguageSwitcher } from "@/components/site/language-switcher";
import { AnnouncementBell } from "@/components/site/announcement-bell";
import type { StoreAnnouncement } from "@/lib/types";

type Props = {
  locale: Locale;
  authenticated: boolean;
  isAdmin: boolean;
  announcements: StoreAnnouncement[];
  labels: {
    home: string;
    store: string;
    howItWorks: string;
    faq: string;
    contact: string;
    login: string;
    signup: string;
    account: string;
    admin: string;
    openMenu: string;
    closeMenu: string;
  };
  announcement: { en: string; fil: string };
};

const navItems = [
  { key: "home", href: "/" },
  { key: "store", href: "/store" },
  { key: "howItWorks", href: "/how-it-works" },
  { key: "faq", href: "/faq" },
  { key: "contact", href: "/contact" },
] as const;

export function SiteHeader({ locale, authenticated, isAdmin, announcements, labels, announcement }: Props) {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50">
      {/* Announcement strip */}
      <div className="hidden border-b border-line/70 bg-ink-2 lg:block">
        <div className="container-x flex h-[38px] items-center justify-between gap-6">
          <p className="flex min-w-0 items-center gap-2 text-[11.5px] text-muted">
            <Sparkles size={12} className="shrink-0 text-orange-bright" aria-hidden />
            <span className="truncate">{announcement[locale]}</span>
          </p>
          <div className="flex shrink-0 items-center gap-4">
            <a
              href="/how-it-works"
              className="text-[11px] font-medium text-faint transition-colors hover:text-paper"
            >
              {locale === "fil" ? "Paano mag-order" : "How ordering works"}
            </a>
            <LanguageSwitcher locale={locale} />
          </div>
        </div>
      </div>

      {/* Main bar */}
      <div
        className={`border-b transition-colors duration-300 ${
          scrolled
            ? "border-line/70 bg-ink/90 backdrop-blur-xl"
            : "border-line/70 bg-ink/80 backdrop-blur-md"
        }`}
      >
        <div className="container-x">
          <div className="flex h-[64px] items-center justify-between gap-4 lg:h-[76px]">
            <Link href="/" className="group flex shrink-0 items-center" aria-label="FlowSkill home">
              <Logo height={20} priority className="transition-opacity group-hover:opacity-85 sm:hidden" />
              <Logo height={29} priority className="hidden transition-opacity group-hover:opacity-85 sm:block" />
            </Link>

            {!isHome && (
              <nav className="hidden items-center gap-7 lg:flex" aria-label="Main">
                {navItems.map((item) => (
                  <Link
                    key={item.key}
                    href={item.href}
                    className="nav-link"
                    data-active={isActive(item.href)}
                    aria-current={isActive(item.href) ? "page" : undefined}
                  >
                    {labels[item.key]}
                  </Link>
                ))}
              </nav>
            )}

            {isHome ? (
              <div className="hidden items-center gap-2 lg:flex">
                <Link href="/store" className="btn btn-secondary btn-sm" aria-label={labels.store}>
                  <Search size={14} /> {labels.store}
                </Link>
                {isAdmin && (
                  <Link href="/admin" className="btn btn-ghost btn-sm" title={labels.admin}>
                    <LayoutDashboard size={14} /> {labels.admin}
                  </Link>
                )}
                {authenticated && <AnnouncementBell announcements={announcements} locale={locale} />}
                <Link href={authenticated ? "/account" : "/login"} className="btn btn-primary btn-sm">
                  <UserRound size={14} /> {authenticated ? labels.account : labels.login}
                </Link>
              </div>
            ) : (
              <div className="hidden items-center gap-2 lg:flex">
                {authenticated ? (
                  <>
                    {isAdmin && (
                      <Link href="/admin" className="btn btn-ghost btn-sm" title={labels.admin}>
                        <LayoutDashboard size={14} /> {labels.admin}
                      </Link>
                    )}
                    <AnnouncementBell announcements={announcements} locale={locale} />
                    <Link href="/account" className="btn btn-secondary btn-sm">
                      <UserRound size={14} /> {labels.account}
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="btn btn-ghost btn-sm">
                      {labels.login}
                    </Link>
                    <Link href="/register" className="btn btn-primary btn-sm">
                      {labels.signup} <ArrowUpRight size={13} />
                    </Link>
                  </>
                )}
              </div>
            )}

            {isHome ? (
              <div className="flex items-center gap-1.5 lg:hidden">
                <Link href="/store" className="btn btn-secondary btn-sm !h-9 !w-9 !p-0" aria-label={labels.store}>
                  <Search size={17} />
                </Link>
                {isAdmin && (
                  <Link href="/admin" className="btn btn-ghost btn-sm !h-9 !w-9 !p-0" aria-label={labels.admin}>
                    <LayoutDashboard size={16} />
                  </Link>
                )}
                {authenticated && <AnnouncementBell announcements={announcements} locale={locale} />}
                <Link href={authenticated ? "/account" : "/login"} className="btn btn-primary btn-sm !h-9 !w-9 !p-0" aria-label={authenticated ? labels.account : labels.login}>
                  <UserRound size={17} />
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 lg:hidden">
                {authenticated && <AnnouncementBell announcements={announcements} locale={locale} />}
                {!authenticated && (
                  <Link href="/register" className="btn btn-primary btn-sm">
                    {labels.signup}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => setOpen((value) => !value)}
                  className="btn btn-secondary btn-sm px-2.5!"
                  aria-expanded={open}
                  aria-controls="mobile-nav"
                  aria-label={open ? labels.closeMenu : labels.openMenu}
                >
                  {open ? <X size={18} /> : <Menu size={18} />}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {open && (
        <div
          id="mobile-nav"
          className="fixed inset-x-0 bottom-0 top-[64px] z-40 overflow-y-auto border-t border-line/70 bg-ink backdrop-blur-xl lg:hidden"
        >
          <div className="container-x flex min-h-full flex-col py-6">
            <nav className="flex flex-col" aria-label="Mobile">
              {navItems.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className="flex items-center justify-between border-b border-line/70 py-3.5 font-[family-name:var(--font-display)] text-[17px] font-semibold tracking-[-0.02em] text-paper"
                  aria-current={isActive(item.href) ? "page" : undefined}
                >
                  <span className={isActive(item.href) ? "text-orange-light" : undefined}>{labels[item.key]}</span>
                  <ArrowUpRight size={16} className="text-faint" />
                </Link>
              ))}
              <Link
                href={authenticated ? "/account" : "/login"}
                className="flex items-center justify-between border-b border-line/70 py-3.5 font-[family-name:var(--font-display)] text-[17px] font-semibold tracking-[-0.02em] text-paper"
              >
                {authenticated ? labels.account : labels.login}
                <ArrowUpRight size={16} className="text-faint" />
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="flex items-center justify-between border-b border-line/70 py-3.5 font-[family-name:var(--font-display)] text-[17px] font-semibold tracking-[-0.02em] text-paper"
                >
                  {labels.admin}
                  <ArrowUpRight size={16} className="text-faint" />
                </Link>
              )}
            </nav>

            <div className="mt-6 flex flex-col gap-3">
              {!authenticated ? (
                <>
                  <Link href="/register" className="btn btn-primary btn-lg w-full">
                    {labels.signup} <ArrowUpRight size={15} />
                  </Link>
                  <Link href="/login" className="btn btn-secondary btn-lg w-full">
                    {labels.login}
                  </Link>
                </>
              ) : (
                <Link href="/account" className="btn btn-secondary btn-lg w-full">
                  {labels.account}
                </Link>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between gap-3 rounded-xl border border-line bg-ink-2 px-3.5 py-3">
              <span className="text-[10.5px] uppercase tracking-[0.16em] text-faint">Language</span>
              <LanguageSwitcher locale={locale} />
            </div>

            <p className="mt-auto pt-8 text-[11.5px] leading-relaxed text-faint">{announcement[locale]}</p>
          </div>
        </div>
      )}
    </header>
  );
}
