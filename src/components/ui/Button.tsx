"use client";

import { forwardRef } from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className = "",
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const base =
      "inline-flex items-center justify-center whitespace-nowrap rounded-[var(--radius-md)] font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";
    const variants = {
      primary:
        "border border-transparent bg-[var(--color-brand-primary)] text-white hover:bg-[var(--color-brand-primary-dark)] focus:ring-[var(--color-brand-primary)]",
      secondary:
        "border border-[var(--color-border-medium)] bg-white text-[var(--color-text-primary)] hover:bg-[var(--color-bg-page)] focus:ring-[var(--color-border-medium)]",
      outline:
        "border border-[var(--color-border-medium)] bg-transparent text-[var(--color-text-primary)] hover:bg-[var(--color-bg-subtle)] focus:ring-[var(--color-border-medium)]",
      ghost:
        "border border-transparent text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)] focus:ring-[var(--color-border-medium)]",
      danger: "border border-transparent bg-[var(--color-danger)] text-white hover:bg-[#A93226] focus:ring-[var(--color-danger)]",
    };
    const sizes = {
      sm: "min-h-[44px] px-4 py-2 text-base",
      md: "min-h-[52px] px-6 py-2 text-[16px]",
      lg: "min-h-[56px] px-7 py-2 text-[18px]",
    };

    return (
      <button
        ref={ref}
        className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? (
          <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = "Button";

export { Button };
