"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronRight, Plus } from "lucide-react";
import { HOME_TEMPLATES } from "@/lib/home-templates";
import type { TemplateItem } from "@/lib/home-templates";
import { applyHomeTemplate, createHomeProject } from "./actions";
import { Button } from "@/components/ui/Button";

type CreateProjectFn = (data: {
  name: string;
  category: "bill" | "maintenance" | "document" | "other";
  dueDate?: string;
  notes?: string;
}) => Promise<void>;

interface HomeTemplateButtonsProps {
  onCreateProject?: CreateProjectFn;
}

export function HomeTemplateButtons({ onCreateProject = createHomeProject }: HomeTemplateButtonsProps) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [addingKey, setAddingKey] = useState<string | null>(null);

  async function handleApply(templateId: string) {
    setLoadingId(templateId);
    try {
      await applyHomeTemplate(templateId);
      router.refresh();
    } catch {
      setLoadingId(null);
    } finally {
      setLoadingId(null);
    }
  }

  async function handleAddItem(templateId: string, item: TemplateItem) {
    const key = `${templateId}-${item.name}`;
    setAddingKey(key);
    try {
      await onCreateProject({
        name: item.name,
        category: item.category,
        notes: item.notes,
      });
      router.refresh();
    } catch {
      setAddingKey(null);
    } finally {
      setAddingKey(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {HOME_TEMPLATES.map((template) => (
          <Button
            key={template.id}
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleApply(template.id)}
            disabled={!!loadingId}
            isLoading={loadingId === template.id}
            className="min-h-[44px] gap-1.5 text-base"
          >
            <Plus className="h-4 w-4" />
            {template.label}
          </Button>
        ))}
      </div>

      <details className="group rounded-lg border border-slate-200 bg-slate-50/50">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-100/80 hover:text-slate-900 [&::-webkit-details-marker]:hidden">
          <ChevronRight className="h-4 w-4 shrink-0 transition group-open:rotate-90" />
          Add one item from a checklist
        </summary>
        <div className="border-t border-slate-200 px-4 pb-3 pt-2">
          {HOME_TEMPLATES.map((template) => (
            <details key={template.id} className="mt-2 first:mt-0">
              <summary className="flex cursor-pointer list-none items-center gap-2 py-1.5 text-sm text-slate-600 hover:text-slate-900 [&::-webkit-details-marker]:hidden">
                <ChevronDown className="h-4 w-4 shrink-0" />
                {template.label}
              </summary>
              <ul className="ml-6 mt-1 space-y-1">
                {template.items.map((item) => {
                  const key = `${template.id}-${item.name}`;
                  const isAdding = addingKey === key;
                  return (
                    <li key={key} className="flex items-center justify-between gap-2 py-1">
                      <span className="min-w-0 flex-1 text-sm text-slate-700">
                        {item.name}
                        {item.notes && (
                          <span className="ml-1 text-slate-500">— {item.notes}</span>
                        )}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={!!addingKey}
                        isLoading={isAdding}
                        onClick={() => handleAddItem(template.id, item)}
                        className="shrink-0"
                      >
                        Add
                      </Button>
                    </li>
                  );
                })}
              </ul>
            </details>
          ))}
        </div>
      </details>
    </div>
  );
}
