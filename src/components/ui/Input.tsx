import { forwardRef } from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  description?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", label, description, error, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
    const describedBy = [error && `${inputId}-error`, description && `${inputId}-desc`].filter(Boolean).join(" ") || undefined;

    return (
      <div className="w-full">
        {label && (
          <label
            htmlFor={inputId}
            className="mb-1 block text-[16px] font-medium text-[var(--color-text-primary)]"
          >
            {label}
          </label>
        )}
        {description && (
          <p id={`${inputId}-desc`} className="mb-1 text-[16px] text-[var(--color-text-secondary)]">
            {description}
          </p>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`w-full min-h-[52px] rounded-[var(--radius-md)] border-2 border-[var(--color-border-medium)] bg-white px-4 py-3 text-[17px] text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-brand-primary)] focus:outline-none focus:ring-2 focus:ring-[rgba(193,125,42,0.15)] disabled:bg-[var(--color-bg-subtle)] disabled:text-[var(--color-text-muted)] ${className}`}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          {...props}
        />
        {error && (
          <p id={`${inputId}-error`} className="mt-2 text-[14px] text-[var(--color-danger)]" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = "Input";

export { Input };
