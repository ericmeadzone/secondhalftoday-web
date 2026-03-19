interface SectionHeaderProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
  /** Tighter spacing and smaller text */
  compact?: boolean;
}

export function SectionHeader({ title, description, action, compact }: SectionHeaderProps) {
  return (
    <div
      className={`flex flex-col gap-0.5 sm:flex-row sm:items-center sm:justify-between ${compact ? "mb-0" : "mb-5 gap-2"}`}
    >
      <div>
        <h2 className={compact ? "text-base font-semibold text-slate-900" : "text-xl font-semibold text-slate-900"}>
          {title}
        </h2>
        {description && (
          <p className={compact ? "mt-0 text-sm text-slate-600" : "mt-1 text-base text-slate-600"}>
            {description}
          </p>
        )}
      </div>
      {action && <div className={compact ? "mt-1 sm:mt-0" : "mt-2 sm:mt-0"}>{action}</div>}
    </div>
  );
}
