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
  CONTRIBUTION_CATEGORY_OPTIONS,
} from "@/lib/validation/application";
import { MultiSelect } from "@/components/ui/MultiSelect";
import { TextAreaField } from "@/components/ui/TextAreaField";

interface StepProps {
  register: UseFormRegister<ApplicationInput>;
  errors: FieldErrors<ApplicationInput>;
  watch: UseFormWatch<ApplicationInput>;
  setValue: UseFormSetValue<ApplicationInput>;
}

export function ContributionStep({
  register,
  errors,
  watch,
  setValue,
}: StepProps) {
  const categories = watch("contribution_categories") || [];
  const contribDesc = watch("contribution_description") || "";
  const motivation = watch("motivation") || "";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-light uppercase leading-[1.2] tracking-[0.16em] text-warmwhite">
          WHAT DO YOU BRING
          <br />
          TO THE <span className="italic font-normal text-burnt">NETWORK?</span>
        </h2>
        <p className="mt-2.5 text-xs sm:text-sm text-mutedgrey">
          Founders Gate works because members give as meaningfully as they ask.
        </p>
      </div>

      <MultiSelect
        label="How You Can Contribute"
        requiredMark
        options={CONTRIBUTION_CATEGORY_OPTIONS}
        value={categories}
        onChange={(next) =>
          setValue(
            "contribution_categories",
            next as ApplicationInput["contribution_categories"],
            { shouldValidate: true, shouldDirty: true }
          )
        }
        error={errors.contribution_categories?.message}
      />

      <TextAreaField
        label="How You Can Help Other Builders (Optional)"
        rows={3}
        maxLength={1000}
        currentLength={contribDesc.length}
        placeholder="Experience, access, or practical leverage you can offer peers."
        error={errors.contribution_description?.message}
        {...register("contribution_description")}
      />

      <TextAreaField
        label="Why Do You Want to Join Founders Gate? (Optional)"
        rows={3}
        maxLength={1000}
        currentLength={motivation.length}
        placeholder="What makes this the right room for you right now?"
        error={errors.motivation?.message}
        {...register("motivation")}
      />
    </div>
  );
}
