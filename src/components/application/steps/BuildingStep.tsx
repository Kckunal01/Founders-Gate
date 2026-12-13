"use client";

import React from "react";
import { UseFormRegister, FieldErrors, UseFormWatch } from "react-hook-form";
import {
  ApplicationInput,
  INDUSTRY_OPTIONS,
  ROLE_OPTIONS,
  STARTUP_STAGE_OPTIONS,
} from "@/lib/validation/application";
import { TextField } from "@/components/ui/TextField";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { SelectField } from "@/components/ui/SelectField";

interface StepProps {
  register: UseFormRegister<ApplicationInput>;
  errors: FieldErrors<ApplicationInput>;
  watch: UseFormWatch<ApplicationInput>;
}

export function BuildingStep({ register, errors, watch }: StepProps) {
  const descValue = watch("startup_description") || "";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-light uppercase leading-[1.2] tracking-[0.16em] text-warmwhite">
          TELL US WHAT
          <br />
          YOU&apos;RE{" "}
          <span className="italic font-normal text-burnt">BUILDING.</span>
        </h2>
        <p className="mt-2.5 text-xs sm:text-sm text-mutedgrey">
          A few details about your startup, idea and where you are right now.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="Startup / Company Name"
          requiredMark
          placeholder="Company name or Independent / exploring"
          error={errors.company_name?.message}
          {...register("company_name")}
        />
        <TextField
          label="Website (Optional)"
          type="url"
          placeholder="https://"
          error={errors.website?.message}
          {...register("website")}
        />
      </div>

      <TextAreaField
        label="Startup Idea / Short Description"
        requiredMark
        rows={3}
        maxLength={1000}
        currentLength={descValue.length}
        placeholder="Concisely describe what you are building and for whom."
        error={errors.startup_description?.message}
        {...register("startup_description")}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <SelectField
          label="Industry"
          requiredMark
          options={INDUSTRY_OPTIONS}
          placeholder="Select industry"
          error={errors.industry?.message}
          {...register("industry")}
        />
        <SelectField
          label="Your Role"
          requiredMark
          options={ROLE_OPTIONS}
          placeholder="Select role"
          error={errors.role?.message}
          {...register("role")}
        />
        <SelectField
          label="Startup Stage"
          requiredMark
          options={STARTUP_STAGE_OPTIONS}
          placeholder="Select stage"
          error={errors.startup_stage?.message}
          {...register("startup_stage")}
        />
      </div>
    </div>
  );
}
