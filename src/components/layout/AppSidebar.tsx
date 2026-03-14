"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  Home,
  Shield,
  LayoutDashboard,
  Settings,
} from "lucide-react";
import { MODULES } from "@/lib/modules";
import { APP_NAME } from "@/lib/constants";

const iconMap = {
  Calendar,
  Home,
  Shield,
};

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex w-64 flex-col border-r border-slate-200 bg-slate-50">
      <div className="flex h-16 items-center border-b border-slate-200 px-4">
        <Link href="/dashboard" className="font-semibold text-slate-900">
          {APP_NAME}
        </Link>
      </div>
      <nav className="flex-1 space-y-1 p-2">
        <Link
          href="/dashboard"
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
            pathname === "/dashboard"
              ? "bg-amber-50 text-amber-900"
              : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          <LayoutDashboard className="h-5 w-5" />
          Dashboard
        </Link>
        {MODULES.map((mod) => {
          const Icon = iconMap[mod.icon as keyof typeof iconMap];
          const isActive = pathname.startsWith(mod.href);
          return (
            <Link
              key={mod.id}
              href={mod.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
                isActive ? "bg-amber-50 text-amber-900" : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              {Icon && <Icon className="h-5 w-5" />}
              {mod.title}
            </Link>
          );
        })}
        <Link
          href="/settings"
          className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
            pathname === "/settings"
              ? "bg-amber-50 text-amber-900"
              : "text-slate-700 hover:bg-slate-100"
          }`}
        >
          <Settings className="h-5 w-5" />
          Settings
        </Link>
      </nav>
    </aside>
  );
}
