"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "@/components/site/logo";
import {
  Activity, Bell, ChevronLeft, CreditCard, FileQuestion, FolderTree, Globe2, LayoutDashboard, LogOut, Mail, MailOpen,
  Menu, Package, Settings, ShoppingCart, Users, X, BadgeCheck,
} from "lucide-react";

export type AdminNavItem = { href: string; label: string; icon: keyof typeof icons; badge?: number };

const icons = {
  overview: LayoutDashboard,
  products: Package,
  categories: FolderTree,
  orders: ShoppingCart,
  verification: BadgeCheck,
  customers: Users,
  content: Globe2,
  faqs: FileQuestion,
  notifications: Bell,
  payments: CreditCard,
  email: Mail,
  updates: MailOpen,
  settings: Settings,
  audit: Activity,
};

export function AdminSidebar({
  items,
  adminEmail,
  storeUrl,
}: {
  items: AdminNavItem[];
  adminEmail: string;
  storeUrl: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const groups: { title: string; keys: AdminNavItem["icon"][] }[] = [
    { title: "Store", keys: ["overview", "products", "categories"] },
    { title: "Operations", keys: ["orders", "verification", "customers"] },
    { title: "Content", keys: ["content", "faqs"] },
    { title: "Configuration", keys: ["notifications", "payments", "email", "updates", "settings", "audit"] },
  ];

  const Nav = (
    <div className="flex h-full flex-col">
      <div className="flex h-[64px] items-center justify-between border-b border-line/70 px-4">
        <Link href="/admin" className="flex items-center gap-2">
          <Logo height={18} />
          <span className="rounded-md border border-orange-bright/25 bg-orange/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-orange-light">
            Admin
          </span>
        </Link>
        <button type="button" onClick={() => setOpen(false)} className="rounded-md p-1 text-faint hover:text-paper lg:hidden" aria-label="Close menu">
          <X size={18} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4" aria-label="Admin">
        {groups.map((group) => (
          <div key={group.title} className="mb-5">
            <p className="px-2.5 pb-1.5 text-[9.5px] font-bold uppercase tracking-[0.18em] text-faint/80">{group.title}</p>
            <ul className="space-y-0.5">
              {group.keys.map((key) => {
                const item = items.find((entry) => entry.icon === key);
                if (!item) return null;
                const active = item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
                const Icon = icons[item.icon];
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-[12.5px] font-medium transition-colors ${
                        active ? "bg-orange/16 text-paper" : "text-muted hover:bg-white/[0.04] hover:text-paper"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon size={15} className={active ? "text-orange-light" : "text-faint"} /> {item.label}
                      </span>
                      {item.badge ? <span className="rounded-full bg-orange px-1.5 text-[10px] font-bold text-paper">{item.badge}</span> : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-line/70 p-3">
        <p className="truncate px-2 text-[11px] text-faint">{adminEmail}</p>
        <Link href={storeUrl} className="mt-2 flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11.5px] text-muted hover:bg-white/[0.04] hover:text-paper">
          <ChevronLeft size={13} /> {storeUrl === "/store" ? "Back to store" : "View store"}
        </Link>
        <form action="/logout" method="post">
          <button type="submit" className="mt-1 flex w-full items-center gap-1.5 rounded-lg px-2 py-1.5 text-[11.5px] text-muted hover:bg-white/[0.04] hover:text-paper">
            <LogOut size={13} /> Sign out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <>
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-line/70 bg-shell/95 px-4 py-3 backdrop-blur-xl lg:hidden">
        <Link href="/admin" className="flex items-center gap-2">
          <Logo height={18} />
          <span className="text-[9px] font-bold uppercase tracking-wider text-orange-light">Admin</span>
        </Link>
        <button type="button" onClick={() => setOpen(true)} className="btn btn-secondary btn-sm px-2.5!" aria-label="Open admin menu">
          <Menu size={17} />
        </button>
      </div>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[236px] border-r border-line/70 bg-shell lg:block">{Nav}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button type="button" className="absolute inset-0 bg-black/70" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[280px] border-r border-line bg-shell">{Nav}</div>
        </div>
      )}
    </>
  );
}

export function AdminPageHeader({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-[clamp(1.35rem,2.4vw,1.75rem)] text-paper">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-[12.5px] leading-relaxed text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
