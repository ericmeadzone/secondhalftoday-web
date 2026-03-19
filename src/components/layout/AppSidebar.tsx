"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  FolderOpen,
  Pill,
  Home,
  ShieldCheck,
  Users,
  LayoutDashboard,
  Sparkles,
  Settings,
} from "lucide-react";
import { MODULES } from "@/lib/modules";
import { APP_NAME } from "@/lib/constants";

const iconMap = {
  Calendar: CalendarDays,
  Folder: FolderOpen,
  Pill,
  Home,
  Shield: ShieldCheck,
  Users,
};

interface AppSidebarProps {
  flaggedScamCount?: number;
}

export function AppSidebar({ flaggedScamCount = 0 }: AppSidebarProps) {
  const pathname = usePathname();
  // Onboarding should remain distraction-free if sidebar is ever mounted there.
  if (pathname.startsWith("/onboarding")) return null;
  const baseItemClass =
    "flex min-h-[44px] items-center gap-[10px] rounded-[var(--radius-md)] px-[18px] py-[11px] text-[15px] text-[var(--color-text-secondary)] transition";

  return (
    <aside className="flex w-[196px] flex-col border-r border-[var(--color-border-light)] bg-white">
      <div className="flex h-16 items-center border-b border-[var(--color-border-light)] px-5">
        <Link href="/dashboard" className="font-[var(--font-display)] text-lg font-semibold text-[var(--color-text-primary)]">
          {APP_NAME}
        </Link>
      </div>
      <nav className="flex-1 space-y-1 p-3" aria-label="Main navigation">
        <Link
          href="/dashboard"
          className={`${baseItemClass} ${
            pathname === "/dashboard"
              ? "bg-[var(--color-brand-primary-bg)] font-semibold text-[var(--color-brand-primary-dark)]"
              : "hover:bg-[var(--color-bg-page)]"
          }`}
        >
          <LayoutDashboard width={18} height={18} strokeWidth={1.75} />
          Dashboard
        </Link>
        <Link
          href="/assistant"
          className={`${baseItemClass} ${
            pathname === "/assistant"
              ? "bg-[var(--color-brand-primary-bg)] font-semibold text-[var(--color-brand-primary-dark)]"
              : "hover:bg-[var(--color-bg-page)]"
          }`}
        >
          <Sparkles width={18} height={18} strokeWidth={1.75} />
          My Assistant
        </Link>
        {MODULES.map((mod) => {
          const Icon = iconMap[mod.icon as keyof typeof iconMap];
          const isActive = pathname.startsWith(mod.href);
          const isScamShield = mod.href === "/scam-shield";
          return (
            <Link
              key={mod.id}
              href={mod.href}
              className={`${baseItemClass} ${
                isActive
                  ? "bg-[var(--color-brand-primary-bg)] font-semibold text-[var(--color-brand-primary-dark)]"
                  : "hover:bg-[var(--color-bg-page)]"
              }`}
            >
              {Icon && <Icon width={18} height={18} strokeWidth={1.75} />}
              <span>{mod.title}</span>
              {isScamShield && flaggedScamCount > 0 && (
                <span className="ml-auto inline-flex min-w-[20px] items-center justify-center rounded-[var(--radius-full)] bg-[var(--color-danger)] px-[7px] py-[1px] text-[11px] font-semibold text-white">
                  {flaggedScamCount}
                </span>
              )}
            </Link>
          );
        })}
        <Link
          href="/people"
          className={`${baseItemClass} ${
            pathname === "/people"
              ? "bg-[var(--color-brand-primary-bg)] font-semibold text-[var(--color-brand-primary-dark)]"
              : "hover:bg-[var(--color-bg-page)]"
          }`}
        >
          <Users width={18} height={18} strokeWidth={1.75} />
          My People
        </Link>
        <Link
          href="/settings"
          className={`${baseItemClass} ${
            pathname === "/settings"
              ? "bg-[var(--color-brand-primary-bg)] font-semibold text-[var(--color-brand-primary-dark)]"
              : "hover:bg-[var(--color-bg-page)]"
          }`}
        >
          <Settings width={18} height={18} strokeWidth={1.75} />
          Settings
        </Link>
      </nav>
    </aside>
  );
}
