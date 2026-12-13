"use client";

import React from "react";
import {
  UseFormRegister,
  FieldErrors,
  UseFormWatch,
  UseFormSetValue,
} from "react-hook-form";
import {
  ApplicationInput,
  LOOKING_FOR_OPTIONS,
} from "@/lib/validation/application";
import { MultiSelect } from "@/components/ui/MultiSelect";
import { TextAreaField } from "@/components/ui/TextAreaField";

interface StepProps {
  register: UseFormRegister<ApplicationInput>;
  errors: FieldErrors<ApplicationInput>;
  watch: UseFormWatch<ApplicationInput>;
  setValue: UseFormSetValue<ApplicationInput>;
}

export function NeedsStep({ register, errors, watch, setValue }: StepProps) {
  const lookingFor = watch("looking_for") || [];
  const specificNeeds = watch("specific_needs") || "";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-light uppercase leading-[1.2] tracking-[0.16em] text-warmwhite">
          WHAT WOULD MOVE YOU
          <br />
          <span className="italic font-normal text-burnt">FORWARD</span> RIGHT NOW?
        </h2>
        <p className="mt-2.5 text-xs sm:text-sm text-mutedgrey">
          Choose up to five priorities where the right access makes an immediate difference.
        </p>
      </div>

      <MultiSelect
        label="What You Need"
        requiredMark
        options={LOOKING_FOR_OPTIONS}
        value={lookingFor}
        maxSelections={5}
        onChange={(next) =>
          setValue("looking_for", next as ApplicationInput["looking_for"], {
            shouldValidate: true,
            shouldDirty: true,
          })
        }
        error={errors.looking_for?.message}
      />

      <TextAreaField
        label="Specific Needs (Optional)"
        rows={3}
        maxLength={1000}
        currentLength={specificNeeds.length}
        placeholder="Any concrete introductions, hires, or milestones you are actively working toward."
        error={errors.specific_needs?.message}
        {...register("specific_needs")}
      />
    </div>
  );
}
