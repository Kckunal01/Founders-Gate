"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, X, Loader2 } from "lucide-react";
import {
  applicationSchema,
  ApplicationInput,
} from "@/lib/validation/application";
import { trackEvent } from "@/lib/analytics/track";
import { FoundersGateWordmark } from "@/components/ui/Wordmark";
import { Button } from "@/components/ui/Button";
import { ApplicationProgress } from "./ApplicationProgress";
import { BasicsStep } from "./steps/BasicsStep";
import { BuildingStep } from "./steps/BuildingStep";
import { NeedsStep } from "./steps/NeedsStep";
import { ConnectionsStep } from "./steps/ConnectionsStep";
import { ContributionStep } from "./steps/ContributionStep";
import { SuccessState } from "./SuccessState";

interface ApplicationDialogProps {
  open: boolean;
  sourceSection: "header" | "hero" | "final";
  onClose: () => void;
}

const STEP_FIELDS: Record<number, (keyof ApplicationInput)[]> = {
  1: ["full_name", "email", "phone", "linkedin_url", "location"],
  2: [
    "company_name",
    "website",
    "startup_description",
    "industry",
    "role",
    "startup_stage",
  ],
  3: ["looking_for", "specific_needs"],
  4: ["preferred_connections", "requested_connections"],
  5: [
    "contribution_categories",
    "contribution_description",
    "motivation",
  ],
};

const EMPTY_DEFAULTS: ApplicationInput = {
  full_name: "",
  email: "",
  phone: "",
  linkedin_url: "",
  location: "",
  company_name: "",
  website: "",
  startup_description: "",
  industry: "" as ApplicationInput["industry"],
  role: "" as ApplicationInput["role"],
  startup_stage: "" as ApplicationInput["startup_stage"],
  looking_for: [],
  specific_needs: "",
  preferred_connections: [],
  requested_connections: [],
  contribution_categories: [],
  contribution_description: "",
  motivation: "",
  company_fax: "",
};

export function ApplicationDialog({
  open,
  sourceSection,
  onClose,
}: ApplicationDialogProps) {
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const prefersReduced = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const scrollBodyRef = useRef<HTMLDivElement>(null);

  // Active in-memory state only — zero localStorage/sessionStorage/IndexedDB caching.
  const {
    register,
    handleSubmit,
    trigger,
    watch,
    setValue,
    setError,
    reset,
    control,
    formState: { errors, isDirty },
  } = useForm<ApplicationInput>({
    resolver: zodResolver(applicationSchema),
    mode: "onBlur",
    defaultValues: EMPTY_DEFAULTS,
  });

  const fieldArray = useFieldArray({
    control,
    name: "requested_connections",
  });

  useEffect(() => {
    if (!open) return;
    trackEvent("application_started", { source_section: sourceSection });
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open, sourceSection]);

  useEffect(() => {
    if (!open) return;
    scrollBodyRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    setAnnouncement(
      submitted
        ? "Application submitted successfully. Ready to level up."
        : `Step ${step} of 5`
    );
  }, [step, submitted, open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (confirmDiscard) {
          setConfirmDiscard(false);
        } else {
          attemptClose();
        }
        return;
      }

      if (e.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, isDirty, submitted, confirmDiscard]);

  const clearInMemoryForm = () => {
    fieldArray.replace([]);
    reset(EMPTY_DEFAULTS);
    setStep(1);
    setSubmitError(null);
    setConfirmDiscard(false);
  };

  const attemptClose = () => {
    if (submitting) return;
    if (submitted) {
      clearInMemoryForm();
      setSubmitted(false);
      onClose();
      return;
    }
    const hasConnections = fieldArray.fields.length > 0;
    if ((isDirty || hasConnections || step > 1) && !confirmDiscard) {
      setConfirmDiscard(true);
      return;
    }
    clearInMemoryForm();
    onClose();
  };

  const handleKeepEditing = () => {
    setConfirmDiscard(false);
  };

  const handleDiscardApplication = () => {
    trackEvent("application_abandoned", { last_completed_step: step - 1 });
    clearInMemoryForm();
    onClose();
  };

  const handleNext = async () => {
    setSubmitError(null);
    const fieldsToCheck = STEP_FIELDS[step];
    const valid = await trigger(fieldsToCheck, { shouldFocus: true });
    if (!valid) {
      const firstErr = Object.keys(errors)[0] || "unknown";
      trackEvent("application_validation_error", {
        step_number: step,
        field_key: firstErr,
      });
      return;
    }
    trackEvent("application_step_completed", { step_number: step });
    setStep((prev) => Math.min(prev + 1, 5));
  };

  const handleBack = () => {
    setSubmitError(null);
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const onSubmit = async (data: ApplicationInput) => {
    if (submitting) return;
    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const body = await res.json().catch(() => null);

      if (!res.ok) {
        if (res.status === 400 && body?.fields) {
          for (const [fieldKey, message] of Object.entries(body.fields)) {
            setError(fieldKey as keyof ApplicationInput, {
              type: "server",
              message: String(message),
            });
          }
        }
        setSubmitError(
          body?.error ||
            "We could not submit your application. Your entries are still here; please try again."
        );
        setSubmitting(false);
        return;
      }

      trackEvent("application_submitted", {
        industry: data.industry,
        stage: data.startup_stage,
      });

      // Show success screen, then clear sensitive client-side form state
      setSubmitted(true);
      setSubmitting(false);
      clearInMemoryForm();
    } catch {
      setSubmitError(
        "We could not submit your application. Your entries are still here; please try again."
      );
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="Founders Gate Application"
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="fixed inset-0 z-50 bg-space/95 text-warmwhite flex flex-col overflow-hidden"
        >
          {/* Screen-reader live region */}
          <div className="sr-only" aria-live="polite" aria-atomic="true">
            {announcement}
          </div>

          {/* 1. Animated orange-to-teal atmospheric light illumination */}
          <motion.div
            aria-hidden="true"
            initial={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute inset-0 z-0"
            style={{
              background:
                "radial-gradient(ellipse 68% 58% at 6% 6%, rgba(232, 91, 25, 0.30) 0%, rgba(232, 91, 25, 0.09) 38%, transparent 68%), radial-gradient(ellipse 64% 56% at 94% 94%, rgba(57, 127, 131, 0.24) 0%, rgba(57, 127, 131, 0.07) 40%, transparent 68%)",
            }}
          />

          {/* 2. Subtle shifting background artwork */}
          <motion.div
            aria-hidden="true"
            initial={prefersReduced ? undefined : { opacity: 0, x: 16 }}
            animate={{ opacity: 0.22, x: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, x: 16 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none absolute top-0 right-0 h-[28rem] w-[36rem] mix-blend-screen"
          >
            <Image
              src="/images/founders-gate-hero.png"
              alt=""
              fill
              sizes="580px"
              className="object-cover object-right opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-bl from-transparent via-space/75 to-space" />
          </motion.div>

          {/* 3. Center-emerging application surface */}
          {submitted ? (
            <motion.div
              initial={prefersReduced ? undefined : { opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={prefersReduced ? undefined : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex-1 overflow-y-auto"
            >
              <SuccessState onBackToSite={attemptClose} />
            </motion.div>
          ) : (
            <motion.div
              ref={scrollBodyRef}
              initial={
                prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 16 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={
                prefersReduced ? undefined : { opacity: 0, scale: 0.96, y: 12 }
              }
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 flex-1 overflow-y-auto px-5 py-6 sm:px-10 sm:py-10"
            >
              <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <FoundersGateWordmark size="sm" />
                    <button
                      type="button"
                      onClick={attemptClose}
                      aria-label="Close application"
                      className="inline-flex h-9 w-9 items-center justify-center text-mutedgrey transition-colors hover:text-warmwhite"
                    >
                      <X className="h-5 w-5 stroke-[1.25]" />
                    </button>
                  </div>

                  <motion.div
                    initial={prefersReduced ? undefined : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.08 }}
                    className="mb-8"
                  >
                    <ApplicationProgress currentStep={step} />
                  </motion.div>

                  <form
                    id="founders-gate-application-form"
                    onSubmit={handleSubmit(onSubmit)}
                    noValidate
                  >
                    <input
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      aria-hidden="true"
                      className="hidden"
                      {...register("company_fax")}
                    />

                    {step === 1 && (
                      <BasicsStep register={register} errors={errors} />
                    )}
                    {step === 2 && (
                      <BuildingStep
                        register={register}
                        errors={errors}
                        watch={watch}
                      />
                    )}
                    {step === 3 && (
                      <NeedsStep
                        register={register}
                        errors={errors}
                        watch={watch}
                        setValue={setValue}
                      />
                    )}
                    {step === 4 && (
                      <ConnectionsStep
                        register={register}
                        errors={errors}
                        watch={watch}
                        setValue={setValue}
                        fieldArray={fieldArray}
                      />
                    )}
                    {step === 5 && (
                      <ContributionStep
                        register={register}
                        errors={errors}
                        watch={watch}
                        setValue={setValue}
                      />
                    )}

                    {submitError && (
                      <div
                        role="alert"
                        className="mt-6 rounded-sm border border-burnt/70 bg-burnt/10 px-4 py-3 text-xs text-warmwhite"
                      >
                        {submitError}
                      </div>
                    )}
                  </form>
                </div>

                <div className="mt-10 flex items-center justify-between border-t border-white/10 pt-6">
                  <div>
                    {step > 1 && (
                      <Button
                        variant="ghost"
                        onClick={handleBack}
                        disabled={submitting}
                      >
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Back</span>
                      </Button>
                    )}
                  </div>

                  <div>
                    {step < 5 ? (
                      <Button variant="continue" onClick={handleNext}>
                        <span>Continue</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    ) : (
                      <Button
                        variant="continue"
                        type="submit"
                        form="founders-gate-application-form"
                        disabled={submitting}
                      >
                        {submitting ? (
                          <>
                            <Loader2
                              className="h-3.5 w-3.5 animate-spin"
                              aria-hidden="true"
                            />
                            <span>Submitting...</span>
                          </>
                        ) : (
                          <>
                            <span>Submit Application</span>
                            <ArrowRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Confirmation overlay on premature close */}
          <AnimatePresence>
            {confirmDiscard && (
              <motion.div
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="leave-confirm-title"
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="fixed inset-0 z-[60] flex items-center justify-center bg-space/90 backdrop-blur-md p-5"
              >
                <motion.div
                  initial={
                    prefersReduced
                      ? undefined
                      : { opacity: 0, scale: 0.96, y: 10 }
                  }
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={
                    prefersReduced
                      ? undefined
                      : { opacity: 0, scale: 0.96, y: 8 }
                  }
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full max-w-md border border-white/15 bg-charcoal/95 p-8 sm:p-10 text-center space-y-6"
                >
                  <h3
                    id="leave-confirm-title"
                    className="text-xl sm:text-2xl font-light uppercase tracking-[0.2em] text-warmwhite"
                  >
                    LEAVING{" "}
                    <span className="italic font-normal text-burnt">
                      SO SOON?
                    </span>
                  </h3>

                  <p className="text-xs sm:text-sm leading-relaxed text-mutedgrey">
                    Your application hasn&apos;t been submitted yet.
                  </p>

                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
                    <Button
                      variant="continue"
                      onClick={handleKeepEditing}
                      className="w-full sm:w-auto"
                    >
                      Keep Editing
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={handleDiscardApplication}
                      className="w-full sm:w-auto justify-center border border-white/15 px-5 py-3 text-warmwhite/80 hover:border-burnt hover:text-burnt"
                    >
                      Discard Application
                    </Button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
