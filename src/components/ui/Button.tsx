"use client";

import React from "react";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "bracket" | "outline" | "continue" | "ghost";
  children: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button({ variant = "bracket", className = "", children, ...props }, ref) {
    if (variant === "bracket") {
      return (
        <button
          ref={ref}
          type="button"
          className={`group relative inline-flex items-center gap-3 px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-warmwhite transition-colors duration-300 hover:text-burnt focus-visible:outline-burnt disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
          {...props}
        >
          {/* Left architectural bracket */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 bottom-0 w-2.5 border-l border-t border-b border-warmwhite/60 transition-all duration-300 group-hover:border-burnt group-hover:w-3"
          />
          {/* Right architectural bracket */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 bottom-0 w-2.5 border-r border-t border-b border-warmwhite/60 transition-all duration-300 group-hover:border-burnt group-hover:w-3"
          />
          {children}
        </button>
      );
    }

    if (variant === "outline") {
      return (
        <button
          ref={ref}
          type="button"
          className={`inline-flex items-center gap-2 border border-burnt/80 bg-transparent px-4 py-2 text-[10px] font-medium uppercase tracking-[0.2em] text-warmwhite transition-all duration-300 hover:border-burnt hover:bg-burnt/10 disabled:opacity-50 ${className}`}
          {...props}
        >
          {children}
        </button>
      );
    }

    if (variant === "continue") {
      return (
        <button
          ref={ref}
          type="button"
          className={`inline-flex items-center justify-center gap-3 border border-burnt bg-burnt/5 px-6 py-3 text-[11px] font-medium uppercase tracking-[0.22em] text-warmwhite shadow-[0_0_24px_rgba(232,91,25,0.18)] transition-all duration-300 hover:bg-burnt hover:text-space disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
          {...props}
        >
          {children}
        </button>
      );
    }

    return (
      <button
        ref={ref}
        type="button"
        className={`inline-flex items-center gap-2 px-3 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-mutedgrey transition-colors duration-200 hover:text-warmwhite disabled:opacity-40 ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);
