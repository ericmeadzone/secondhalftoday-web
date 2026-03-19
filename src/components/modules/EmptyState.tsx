interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  /** Tighter padding and smaller text */
  compact?: boolean;
}

export function EmptyState({ icon, title, description, action, compact }: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 ${compact ? "py-6 px-4" : "py-14 px-8"}`}
    >
      {icon && (
        <div className={compact ? "mb-3 text-slate-400" : "mb-5 text-slate-400"} aria-hidden="true">
          {icon}
        </div>
      )}
      <h3 className={compact ? "text-center text-base font-semibold text-slate-900" : "text-center text-xl font-semibold text-slate-900"}>
        {title}
      </h3>
      {description && (
        <p className={compact ? "mt-2 max-w-md text-center text-sm text-slate-600 leading-snug" : "mt-3 max-w-md text-center text-base text-slate-600 leading-relaxed"}>
          {description}
        </p>
      )}
      {action && <div className={compact ? "mt-4" : "mt-6"}>{action}</div>}
    </div>
  );
}
