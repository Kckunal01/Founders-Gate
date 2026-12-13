"use client";

import React from "react";
import { FormError } from "./FormError";

interface TextFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  requiredMark?: boolean;
  error?: string;
}

export const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
  function TextField(
    { label, requiredMark, error, id, className = "", ...props },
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
        <input
          ref={ref}
          id={inputId}
          aria-required={requiredMark}
          aria-invalid={Boolean(error)}
          aria-describedby={errorId}
          className={`w-full rounded-sm border bg-charcoal/90 px-4 py-3 text-sm text-warmwhite placeholder:text-mutedgrey/45 transition-colors duration-200 focus:border-burnt focus:outline-none ${
            error ? "border-burnt" : "border-white/10 hover:border-white/20"
          } ${className}`}
          {...props}
        />
        <FormError message={error} id={errorId} />
      </div>
    );
  }
);
