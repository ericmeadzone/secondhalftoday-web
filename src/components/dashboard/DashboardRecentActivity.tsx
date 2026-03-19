"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatRelative, formatStartsAtShort } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";

export type ActivityItem =
  | {
      type: "appointment";
      id: string;
      title: string;
      date: string;
      href: string;
    }
  | {
      type: "home";
      id: string;
      title: string;
      date: string;
      href: string;
    }
  | {
      type: "scam";
      id: string;
      title: string;
      date: string;
      href: string;
      flagged: boolean;
    };

interface DashboardRecentActivityProps {
  activities: ActivityItem[];
}

export function DashboardRecentActivity({ activities }: DashboardRecentActivityProps) {
  return (
    <ul className="space-y-2">
      {activities.map((item) => {
        const key = `${item.type}-${item.id}`;
        return (
          <li key={key}>
            <Link
              href={item.href}
              className="flex min-h-[56px] items-center justify-between gap-3 rounded-lg border border-transparent px-4 py-3 transition hover:border-slate-200 hover:bg-slate-50"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-[17px] font-semibold text-slate-900">
                  {item.title}
                </p>
                <p className="mt-1 text-sm text-slate-600">
                  {item.type === "appointment" &&
                    formatStartsAtShort(item.date)}
                  {item.type === "home" && formatRelative(item.date)}
                  {item.type === "scam" && formatRelative(item.date)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                {item.type === "appointment" && (
                  <Badge className="bg-sky-100 text-sky-800">My Day</Badge>
                )}
                {item.type === "home" && (
                  <Badge className="bg-emerald-100 text-emerald-800">My Home</Badge>
                )}
                {item.type === "scam" && (
                  <Badge className="bg-amber-100 text-amber-800">Scam Shield</Badge>
                )}
                <ChevronRight className="h-5 w-5 text-slate-400" aria-hidden="true" />
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
