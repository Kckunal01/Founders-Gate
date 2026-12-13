"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { APPLICATION_STATUSES } from "@/lib/validation/application";
import { Button } from "@/components/ui/Button";

interface Props {
  applicationId: string;
  initialStatus: string;
  initialSpotlight: boolean;
}

export function ApplicationDetailActions({
  applicationId,
  initialStatus,
  initialSpotlight,
}: Props) {
  const router = useRouter();
  const [status, setStatus] = useState(initialStatus);
  const [spotlight, setSpotlight] = useState(initialSpotlight);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);

    const res = await fetch(`/api/admin/applications/${applicationId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        spotlight_approved: spotlight,
        notes: notes.trim() || undefined,
      }),
    });

    setSaving(false);
    if (!res.ok) {
      setFeedback("Could not update application.");
      return;
    }

    setNotes("");
    setFeedback("Saved and recorded in audit trail.");
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSave}
      className="border border-white/10 bg-charcoal/80 p-6 space-y-5"
    >
      <h2 className="text-[10px] font-medium uppercase tracking-[0.22em] text-burnt">
        Review &amp; Status Management
      </h2>

      <div>
        <label
          htmlFor="admin-status"
          className="block text-[10px] uppercase tracking-[0.2em] text-mutedgrey mb-2"
        >
          Application Status
        </label>
        <select
          id="admin-status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="w-full rounded-sm border border-white/10 bg-space px-3 py-2.5 text-sm text-warmwhite focus:border-burnt focus:outline-none"
        >
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <label className="flex items-start gap-3 text-xs text-mutedgrey cursor-pointer">
        <input
          type="checkbox"
          checked={spotlight}
          onChange={(e) => setSpotlight(e.target.checked)}
          className="mt-0.5 accent-burnt"
        />
        <span>
          Flag as candidate for future <strong className="text-warmwhite">The People</strong> spotlight (publish only after separate member consent).
        </span>
      </label>

      <div>
        <label
          htmlFor="admin-note"
          className="block text-[10px] uppercase tracking-[0.2em] text-mutedgrey mb-2"
        >
          Internal Note
        </label>
        <textarea
          id="admin-note"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add reviewer context or next steps..."
          className="w-full rounded-sm border border-white/10 bg-space px-3 py-2.5 text-sm text-warmwhite placeholder:text-mutedgrey/50 focus:border-burnt focus:outline-none"
        />
      </div>

      {feedback && <p className="text-xs text-burnt">{feedback}</p>}

      <Button
        variant="continue"
        type="submit"
        disabled={saving}
        className="w-full"
      >
        {saving ? "Saving..." : "Update Application"}
      </Button>
    </form>
  );
}
