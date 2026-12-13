"use client";

import React from "react";
import { ChevronDown } from "lucide-react";
import { FormError } from "./FormError";

interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: readonly string[];
  placeholder?: string;
  requiredMark?: boolean;
  error?: string;
}

export const SelectField = React.forwardRef<HTMLSelectElement, SelectFieldProps>(
  function SelectField(
    {
      label,
      options,
      placeholder = "Select an option",
      requiredMark,
      error,
      id,
      className = "",
      ...props
    },
    ref
  ) {
    const selectId = id || props.name;
    const errorId = error ? `${selectId}-error` : undefined;

    return (
      <div className="w-full">
        <label
          htmlFor={selectId}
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
          <select
            ref={ref}
            id={selectId}
            aria-required={requiredMark}
            aria-invalid={Boolean(error)}
            aria-describedby={errorId}
            className={`w-full appearance-none rounded-sm border bg-charcoal/90 px-4 py-3 pr-10 text-sm text-warmwhite transition-colors duration-200 focus:border-burnt focus:outline-none ${
              error ? "border-burnt" : "border-white/10 hover:border-white/20"
            } ${className}`}
            {...props}
          >
            <option value="" className="bg-charcoal text-mutedgrey">
              {placeholder}
            </option>
            {options.map((opt) => (
              <option key={opt} value={opt} className="bg-charcoal text-warmwhite">
                {opt}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-mutedgrey"
          />
        </div>
        <FormError message={error} id={errorId} />
      </div>
    );
  }
);
