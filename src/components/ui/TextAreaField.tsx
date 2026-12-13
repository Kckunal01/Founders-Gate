"use client";

import React from "react";
import { FormError } from "./FormError";

interface TextAreaFieldProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  requiredMark?: boolean;
  error?: string;
  currentLength?: number;
  maxLength?: number;
}

export const TextAreaField = React.forwardRef<
  HTMLTextAreaElement,
  TextAreaFieldProps
>(function TextAreaField(
  {
    label,
    requiredMark,
    error,
    id,
    currentLength,
    maxLength,
    className = "",
    ...props
  },
  ref
) {
  const inputId = id || props.name;
  const errorId = error ? `${inputId}-error` : undefined;

  return (
    <div className="w-full">
      <label
        htmlFor={inputId}
        className="block text-[10px] font-medium uppercase tracking-[0.2em] text-mutedgrey mb-2"
      >
        {label}
        {requiredMark && (
          <span className="ml-1 text-burnt" aria-hidden="true">
            *
          </span>
        )}
      </label>
      <div className="relative">
        <textarea
          ref={ref}
          id={inputId}
          maxLength={maxLength}
          aria-required={requiredMark}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          className={`w-full rounded-sm border bg-charcoal/90 px-4 py-3 pb-7 text-sm leading-relaxed text-warmwhite placeholder:text-mutedgrey/45 transition-colors duration-200 focus:border-burnt focus:outline-none resize-y ${
            error ? "border-burnt" : "border-white/10 hover:border-white/20"
          } ${className}`}
          {...props}
        />
        {typeof maxLength === "number" && (
          <span className="pointer-events-none absolute bottom-2.5 right-3 text-[10px] tracking-[0.12em] text-mutedgrey/70">
            {currentLength ?? 0} / {maxLength}
          </span>
        )}
      </div>
      <FormError message={error} id={errorId} />
    </div>
  );
});
