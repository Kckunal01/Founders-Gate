"use client";

import React from "react";
import { UseFormRegister, FieldErrors } from "react-hook-form";
import { ApplicationInput } from "@/lib/validation/application";
import { TextField } from "@/components/ui/TextField";

interface StepProps {
  register: UseFormRegister<ApplicationInput>;
  errors: FieldErrors<ApplicationInput>;
}

export function BasicsStep({ register, errors }: StepProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-light uppercase leading-[1.2] tracking-[0.16em] text-warmwhite">
          FIRST, <span className="italic font-normal text-burnt">THE BASICS.</span>
        </h2>
        <p className="mt-2.5 text-xs sm:text-sm text-mutedgrey">
          Who you are and where we can reach you.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="Full Name"
          requiredMark
          placeholder="Your full name"
          autoComplete="name"
          error={errors.full_name?.message}
          {...register("full_name")}
        />
        <TextField
          label="Email Address"
          requiredMark
          type="email"
          placeholder="you@company.com"
          autoComplete="email"
          error={errors.email?.message}
          {...register("email")}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <TextField
          label="Phone (With Country Code)"
          requiredMark
          type="tel"
          placeholder="+1 415 555 0199"
          autoComplete="tel"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <TextField
          label="Current Location"
          requiredMark
          placeholder="City, Country"
          autoComplete="address-level2"
          error={errors.location?.message}
          {...register("location")}
        />
      </div>

      <TextField
        label="LinkedIn Profile URL"
        requiredMark
        type="url"
        placeholder="https://www.linkedin.com/in/your-profile"
        error={errors.linkedin_url?.message}
        {...register("linkedin_url")}
      />
    </div>
  );
}
