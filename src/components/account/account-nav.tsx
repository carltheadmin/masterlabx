"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, LayoutGrid, Package, Settings, ShoppingBag } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";

export function AccountNav({ locale, unread }: { locale: Locale; unread: number }) {
  const pathname = usePathname();
  const items = [
    { href: "/account", label: t(locale, "account.overview"), icon: LayoutGrid },
    { href: "/account/orders", label: t(locale, "account.orders"), icon: ShoppingBag },
    { href: "/account/products", label: t(locale, "account.products"), icon: Package },
    { href: "/account/notifications", label: t(locale, "account.notifications"), icon: Bell, badge: unread },
    { href: "/account/settings", label: t(locale, "account.settings"), icon: Settings },
  ];

  // "/account" must match exactly, but nested pages like /account/orders/<id>
  // should still highlight "My Orders".
  const isActive = (href: string) => (href === "/account" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  return (
    <>
      <nav className="-mx-1 flex flex-wrap gap-1 px-1 pb-2 md:hidden" aria-label="Account">
        {items.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-2 text-[12px] font-semibold transition-colors ${
                active ? "bg-orange/16 text-paper" : "text-muted hover:bg-white/[0.04] hover:text-paper"
              }`}
            >
              <item.icon size={14} /> {item.label}
              {item.badge ? <span className="ml-1 rounded-full bg-orange px-1.5 text-[10px] text-paper">{item.badge}</span> : null}
            </Link>
          );
        })}
      </nav>

      <nav className="hidden md:block" aria-label="Account">
        <ul className="space-y-1">
          {items.map((item) => {
            const active = isActive(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-colors ${
                    active ? "border border-orange-bright/25 bg-orange/14 text-paper" : "border border-transparent text-muted hover:bg-white/[0.04] hover:text-paper"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <item.icon size={15} className={active ? "text-orange-light" : "text-faint"} /> {item.label}
                  </span>
                  {item.badge ? <span className="rounded-full bg-orange px-1.5 text-[10px] font-bold text-paper">{item.badge}</span> : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
