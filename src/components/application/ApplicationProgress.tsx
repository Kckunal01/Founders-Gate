import React from "react";

interface ApplicationProgressProps {
  currentStep: number; // 1..5
  totalSteps?: number;
}

export function ApplicationProgress({
  currentStep,
  totalSteps = 5,
}: ApplicationProgressProps) {
  const stepFormatted = String(currentStep).padStart(2, "0");
  const totalFormatted = String(totalSteps).padStart(2, "0");

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-3">
        <span className="text-[10px] font-medium uppercase tracking-[0.24em] text-warmwhite/85">
          STEP {stepFormatted} / {totalFormatted}
        </span>
      </div>
      <div
        className="grid grid-cols-5 gap-2"
        role="progressbar"
        aria-valuemin={1}
        aria-valuemax={totalSteps}
        aria-valuenow={currentStep}
        aria-label={`Application step ${currentStep} of ${totalSteps}`}
      >
        {Array.from({ length: totalSteps }).map((_, i) => {
          const active = i + 1 <= currentStep;
          return (
            <span
              key={i}
              className={`h-[2px] w-full transition-colors duration-300 ${
                active ? "bg-burnt" : "bg-white/15"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
