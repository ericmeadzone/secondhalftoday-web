import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/format";
import type { HomeProject } from "@/types/home";

interface HomeProjectListProps {
  projects: HomeProject[];
  onToggleComplete?: (id: string, completed: boolean) => void;
  onDelete?: (id: string) => void;
}

const CATEGORY_LABELS: Record<string, string> = {
  bill: "Bill",
  maintenance: "Maintenance",
  document: "Document",
  other: "Other",
};

export function HomeProjectList({
  projects,
  onToggleComplete,
  onDelete,
}: HomeProjectListProps) {
  if (projects.length === 0) return null;

  return (
    <ul className="space-y-2">
      {projects.map((p) => (
        <li
          key={p.id}
          className={`flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 ${
            p.completed ? "opacity-60" : ""
          }`}
        >
          <div className="flex items-center gap-3">
            {onToggleComplete && (
              <input
                type="checkbox"
                checked={p.completed}
                onChange={(e) => onToggleComplete(p.id, e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
              />
            )}
            <div>
              <span
                className={`font-medium ${
                  p.completed ? "line-through text-slate-500" : "text-slate-900"
                }`}
              >
                {p.name}
              </span>
              <div className="mt-0.5 flex items-center gap-2 text-sm text-slate-600">
                <Badge variant="default">{CATEGORY_LABELS[p.category]}</Badge>
                {p.due_date && (
                  <span>Due {formatDate(p.due_date)}</span>
                )}
              </div>
            </div>
          </div>
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(p.id)}
              className="text-sm text-slate-400 hover:text-red-600"
            >
              Remove
            </button>
          )}
        </li>
      ))}
    </ul>
  );
}
