"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X, ArrowUpRight, LayoutDashboard, UserRound } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import type { SiteContent } from "@/lib/types";

type Props = {
  locale: Locale;
  authenticated: boolean;
  isAdmin: boolean;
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

export function SiteHeader({ locale, authenticated, isAdmin, labels, announcement }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="sticky top-0 z-50">
      <div className="border-b border-line/70 bg-[#08070c]/90 backdrop-blur-xl">
        <div className="container-x">
          <div className="flex h-[72px] items-center justify-between gap-4">
            <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="MasterLabX home">
              <img
                src="/brand/masterlabx-wordmark.png"
                alt="MasterLabX"
                width={1188}
                height={330}
                className="h-[40px] w-auto sm:h-[44px]"
              />
            </Link>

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

            <div className="hidden items-center gap-2.5 lg:flex">
              {authenticated ? (
                <>
                  {isAdmin && (
                    <Link href="/admin" className="btn btn-ghost btn-sm" title={labels.admin}>
                      <LayoutDashboard size={15} /> {labels.admin}
                    </Link>
                  )}
                  <Link href="/account" className="btn btn-secondary btn-sm">
                    <UserRound size={15} /> {labels.account}
                  </Link>
                </>
              ) : (
                <>
                  <Link href="/login" className="btn btn-ghost btn-sm">
                    {labels.login}
                  </Link>
                  <Link href="/register" className="btn btn-primary btn-sm">
                    {labels.signup} <ArrowUpRight size={14} />
                  </Link>
                </>
              )}
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              {!authenticated && (
                <Link href="/login" className="btn btn-ghost btn-sm">
                  {labels.login}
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
          </div>
        </div>
      </div>

      {open && (
        <div id="mobile-nav" className="fixed inset-x-0 top-[72px] bottom-0 z-40 overflow-y-auto bg-[#070609]/98 backdrop-blur-xl lg:hidden">
          <div className="container-x flex min-h-full flex-col py-6">
            <nav className="flex flex-col" aria-label="Mobile">
              {navItems.map((item) => (
                <Link
                  key={item.key}
                  href={item.href}
                  className="flex items-center justify-between border-b border-line/70 py-4 font-[family-name:var(--font-display)] text-[19px] font-semibold text-white"
                >
                  {labels[item.key]}
                  <ArrowUpRight size={17} className="text-faint" />
                </Link>
              ))}
              <Link
                href={authenticated ? "/account" : "/login"}
                className="flex items-center justify-between border-b border-line/70 py-4 font-[family-name:var(--font-display)] text-[19px] font-semibold text-white"
              >
                {authenticated ? labels.account : labels.login}
                <ArrowUpRight size={17} className="text-faint" />
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="flex items-center justify-between border-b border-line/70 py-4 font-[family-name:var(--font-display)] text-[19px] font-semibold text-white"
                >
                  {labels.admin}
                  <ArrowUpRight size={17} className="text-faint" />
                </Link>
              )}
            </nav>
            {!authenticated && (
              <Link href="/register" className="btn btn-primary btn-lg mt-7 w-full">
                {labels.signup} <ArrowUpRight size={16} />
              </Link>
            )}
            <p className="mt-auto pt-8 text-[12.5px] leading-relaxed text-faint">{announcement[locale]}</p>
          </div>
        </div>
      )}
    </header>
  );
}
