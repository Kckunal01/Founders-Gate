"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

interface PrivacyNoticeModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyNoticeModal({ open, onClose }: PrivacyNoticeModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-space/90 backdrop-blur-md p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
    >
      <div className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto border border-white/15 bg-charcoal p-6 sm:p-10 text-sm text-mutedgrey">
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
          <h2
            id="privacy-modal-title"
            className="text-xs font-medium uppercase tracking-[0.25em] text-warmwhite"
          >
            Privacy &amp; Data Notice
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close privacy notice"
            className="text-mutedgrey hover:text-warmwhite transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 leading-relaxed">
          <p>
            <strong className="text-warmwhite font-medium">What we collect:</strong>{" "}
            When you apply to Founders Gate, we collect the contact, company,
            building stage, needs, requested connection, and contribution details
            you submit in the application form.
          </p>
          <p>
            <strong className="text-warmwhite font-medium">Why we collect it:</strong>{" "}
            Your details are used solely to review your application, evaluate
            mutual fit, facilitate relevant introductions if approved, and send
            transactional application updates.
          </p>
          <p>
            <strong className="text-warmwhite font-medium">Who can access it:</strong>{" "}
            Application data is stored securely with Row-Level Security enabled
            and is accessible only to authorized Founders Gate reviewers. We do
            not sell applicant data or publish profiles without explicit separate
            consent.
          </p>
          <p>
            <strong className="text-warmwhite font-medium">Retention &amp; deletion:</strong>{" "}
            Applications are retained only as long as required for cohort review
            and network operations. You may request correction or deletion of
            your application data at any time by contacting the Founders Gate
            team.
          </p>
          <p>
            <strong className="text-warmwhite font-medium">Analytics &amp; browser storage:</strong>{" "}
            We do not store personal form entries in browser localStorage by
            default, and we exclude all personal identifiers from analytics
            events.
          </p>
        </div>
      </div>
    </div>
  );
}
