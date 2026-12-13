"use client";

import React from "react";
import {
  UseFormRegister,
  FieldErrors,
  UseFormWatch,
  UseFormSetValue,
  UseFieldArrayReturn,
} from "react-hook-form";
import { Plus, Trash2 } from "lucide-react";
import {
  ApplicationInput,
  PREFERRED_CONNECTION_OPTIONS,
} from "@/lib/validation/application";
import { MultiSelect } from "@/components/ui/MultiSelect";
import { TextField } from "@/components/ui/TextField";

interface StepProps {
  register: UseFormRegister<ApplicationInput>;
  errors: FieldErrors<ApplicationInput>;
  watch: UseFormWatch<ApplicationInput>;
  setValue: UseFormSetValue<ApplicationInput>;
  fieldArray: UseFieldArrayReturn<ApplicationInput, "requested_connections">;
}

export function ConnectionsStep({
  register,
  errors,
  watch,
  setValue,
  fieldArray,
}: StepProps) {
  const preferred = watch("preferred_connections") || [];
  const { fields, append, remove } = fieldArray;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl sm:text-3xl font-light uppercase leading-[1.2] tracking-[0.16em] text-warmwhite">
          WHO WOULD MAKE YOUR
          <br />
          NETWORK MORE{" "}
          <span className="italic font-normal text-burnt">VALUABLE?</span>
        </h2>
        <p className="mt-2.5 text-xs sm:text-sm text-mutedgrey">
          Select who you want around the table, plus up to five specific people you&apos;d like to meet.
        </p>
      </div>

      <MultiSelect
        label="Preferred Connection Categories"
        requiredMark
        options={PREFERRED_CONNECTION_OPTIONS}
        value={preferred}
        onChange={(next) =>
          setValue(
            "preferred_connections",
            next as ApplicationInput["preferred_connections"],
            { shouldValidate: true, shouldDirty: true }
          )
        }
        error={errors.preferred_connections?.message}
      />

      <div className="border-t border-white/10 pt-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-mutedgrey">
              Specific People You&apos;d Like to Connect With (Optional, up to 5)
            </p>
          </div>
          {fields.length < 5 && (
            <button
              type="button"
              onClick={() =>
                append({
                  person_name: "",
                  profile_url: "",
                  connection_reason: "",
                })
              }
              className="inline-flex items-center gap-1.5 border border-white/15 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-warmwhite transition-colors hover:border-burnt hover:text-burnt"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add Person
            </button>
          )}
        </div>

        {fields.length === 0 ? (
          <p className="text-xs text-mutedgrey/70 italic">
            No specific people added yet. You can skip this or add up to 5 names.
          </p>
        ) : (
          <div className="space-y-4">
            {fields.map((field, index) => {
              const rowErrors = errors.requested_connections?.[index];
              return (
                <div
                  key={field.id}
                  className="rounded-sm border border-white/10 bg-charcoal/50 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-burnt">
                      Person 0{index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      aria-label={`Remove person ${index + 1}`}
                      className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.18em] text-mutedgrey hover:text-burnt"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Remove
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <TextField
                      label="Name"
                      requiredMark
                      placeholder="Full name"
                      error={rowErrors?.person_name?.message}
                      {...register(`requested_connections.${index}.person_name`)}
                    />
                    <TextField
                      label="Profile URL (Optional)"
                      type="url"
                      placeholder="https://linkedin.com/in/..."
                      error={rowErrors?.profile_url?.message}
                      {...register(`requested_connections.${index}.profile_url`)}
                    />
                  </div>

                  <TextField
                    label="Why Connect (Optional)"
                    placeholder="Context or shared interest (up to 300 chars)"
                    maxLength={300}
                    error={rowErrors?.connection_reason?.message}
                    {...register(
                      `requested_connections.${index}.connection_reason`
                    )}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
