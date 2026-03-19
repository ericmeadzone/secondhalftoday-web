interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger";
  className?: string;
}

export function Badge({ children, variant = "default", className = "" }: BadgeProps) {
  const variants = {
    default: "bg-[var(--color-bg-subtle)] text-[var(--color-text-secondary)]",
    success: "bg-[var(--color-success-bg)] text-[var(--color-success-text)]",
    warning: "bg-[var(--color-warning-bg)] text-[#7D6608]",
    danger: "bg-[var(--color-danger-bg)] text-[var(--color-danger-text)]",
  };

  return (
    <span
      className={`inline-flex items-center rounded-[var(--radius-full)] px-[10px] py-[3px] text-[12px] font-semibold ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
