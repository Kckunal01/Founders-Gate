import React from "react";

interface WordmarkProps {
  className?: string;
  size?: "sm" | "md";
}

export function FoundersGateWordmark({ className = "", size = "sm" }: WordmarkProps) {
  const height = size === "sm" ? 16 : 20;
  return (
    <span className={`inline-flex items-center select-none ${className}`}>
      <svg
        height={height}
        viewBox="0 0 264 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Founders Gate"
        className="w-auto"
      >
        <text
          x="0"
          y="15"
          fill="#F1EEE7"
          fontFamily="var(--font-sans), Arial, sans-serif"
          fontSize="13.5"
          fontWeight="400"
          letterSpacing="6.5"
        >
          FOUNDERS
        </text>
        <text
          x="182"
          y="15"
          fill="#E85B19"
          fontFamily="var(--font-sans), Arial, sans-serif"
          fontSize="13.5"
          fontWeight="400"
          fontStyle="italic"
          letterSpacing="6.5"
        >
          GATE
        </text>
      </svg>
    </span>
  );
}
