import Link from "next/link";
import { Calendar, Home, Shield } from "lucide-react";
import { MODULES } from "@/lib/modules";
import { ModuleCard } from "@/components/modules/ModuleCard";

const iconMap = {
  Calendar,
  Home,
  Shield,
};

export default function DashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
      <p className="mt-1 text-slate-600">
        Choose a module to get started.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map((mod) => {
          const Icon = iconMap[mod.icon as keyof typeof iconMap];
          return (
            <ModuleCard
              key={mod.id}
              id={mod.id}
              title={mod.title}
              description={mod.description}
              href={mod.href}
              icon={Icon ? <Icon className="h-6 w-6" /> : null}
            />
          );
        })}
      </div>
    </div>
  );
}
