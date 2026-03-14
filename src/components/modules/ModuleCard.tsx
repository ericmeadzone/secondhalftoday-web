import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ModuleId } from "@/lib/modules";

interface ModuleCardProps {
  id: ModuleId;
  title: string;
  description: string;
  href: string;
  icon: React.ReactNode;
}

export function ModuleCard({ title, description, href, icon }: ModuleCardProps) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-amber-200 hover:shadow-md"
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="font-semibold text-slate-900 group-hover:text-amber-800">
          {title}
        </h3>
        <p className="mt-0.5 text-sm text-slate-600">{description}</p>
      </div>
      <ChevronRight className="h-5 w-5 shrink-0 text-slate-400 group-hover:text-amber-600" />
    </Link>
  );
}
