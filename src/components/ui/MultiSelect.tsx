"use client";

import React from "react";
import { FormError } from "./FormError";

interface MultiSelectProps {
  label: string;
  options: readonly string[];
  value: string[];
  onChange: (next: string[]) => void;
  maxSelections?: number;
  requiredMark?: boolean;
  error?: string;
  helperText?: string;
}

export function MultiSelect({
  label,
  options,
  value,
  onChange,
  maxSelections,
  requiredMark,
  error,
  helperText,
}: MultiSelectProps) {
  const toggle = (option: string) => {
    const exists = value.includes(option);
    if (exists) {
      onChange(value.filter((item) => item !== option));
      return;
    }
    if (maxSelections && value.length >= maxSelections) {
      return;
    }
    onChange([...value, option]);
  };

  return (
    <fieldset className="w-full">
      <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2.5">
        <legend className="text-[10px] font-medium uppercase tracking-[0.2em] text-mutedgrey">
          {label}
          {requiredMark && (
            <span className="ml-1 text-burnt" aria-hidden="true">
              *
            </span>
          )}
        </legend>
        <span className="text-[10px] tracking-[0.15em] uppercase text-mutedgrey/80">
          {maxSelections
            ? `${value.length} / ${maxSelections} selected`
            : `${value.length} selected`}
        </span>
      </div>
      {helperText && (
        <p className="mb-3 text-xs text-mutedgrey/80">{helperText}</p>
      )}
      <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
        {options.map((option) => {
          const selected = value.includes(option);
          const disabled =
            !selected && Boolean(maxSelections && value.length >= maxSelections);

          return (
            <button
              key={option}
              type="button"
              aria-pressed={selected}
              disabled={disabled}
              onClick={() => toggle(option)}
              className={`rounded-sm border px-3.5 py-2 text-xs tracking-wide transition-all duration-200 focus-visible:outline-burnt ${
                selected
                  ? "border-burnt bg-burnt/15 text-warmwhite shadow-[0_0_12px_rgba(232,91,25,0.16)]"
                  : disabled
                  ? "border-white/5 bg-charcoal/40 text-mutedgrey/35 cursor-not-allowed"
                  : "border-white/10 bg-charcoal/80 text-mutedgrey hover:border-white/25 hover:text-warmwhite"
              }`}
            >
              {option}
            </button>
          );
        })}
      </div>
      <FormError message={error} />
    </fieldset>
  );
}
