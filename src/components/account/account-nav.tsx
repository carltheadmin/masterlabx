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

  return (
    <>
      <nav className="flex gap-1 overflow-x-auto border-b border-line pb-2 md:hidden" aria-label="Account">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-[12.5px] font-semibold transition-colors ${
                active ? "bg-[rgba(112,40,232,0.16)] text-white" : "text-muted hover:text-white"
              }`}
            >
              <item.icon size={14} /> {item.label}
              {item.badge ? <span className="ml-1 rounded-full bg-purple px-1.5 text-[10px] text-white">{item.badge}</span> : null}
            </Link>
          );
        })}
      </nav>

      <nav className="hidden md:block" aria-label="Account">
        <ul className="space-y-1">
          {items.map((item) => {
            const active = pathname === item.href;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-colors ${
                    active ? "border border-[#3a2f50] bg-[rgba(112,40,232,0.14)] text-white" : "border border-transparent text-muted hover:bg-[#14111d] hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <item.icon size={15} className={active ? "text-lilac" : "text-faint"} /> {item.label}
                  </span>
                  {item.badge ? <span className="rounded-full bg-purple px-1.5 text-[10px] font-bold text-white">{item.badge}</span> : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
