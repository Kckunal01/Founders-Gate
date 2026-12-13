import React from "react";
import Link from "next/link";
import {
  createAdminServiceClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/server";
import { APPLICATION_STATUSES } from "@/lib/validation/application";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const counts: Record<string, number> = {};
  for (const status of APPLICATION_STATUSES) {
    counts[status] = 0;
  }

  let total = 0;
  if (isServiceRoleConfigured()) {
    const supabase = createAdminServiceClient();
    const { data } = await supabase.from("applications").select("status");
    if (data) {
      total = data.length;
      for (const row of data) {
        counts[row.status] = (counts[row.status] || 0) + 1;
      }
    }
  }

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-burnt mb-2">
            Internal Operations
          </p>
          <h1 className="text-2xl sm:text-3xl font-light uppercase tracking-[0.16em]">
            Application Overview
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <a
            href="/api/admin/applications/export"
            className="border border-white/15 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-warmwhite hover:border-burnt transition-colors"
          >
            Export CSV
          </a>
          <Link
            href="/admin/applications"
            className="border border-burnt bg-burnt/10 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-warmwhite hover:bg-burnt hover:text-space transition-colors"
          >
            Review Queue →
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
        <div className="border border-white/10 bg-charcoal/70 p-5">
          <p className="text-[10px] uppercase tracking-[0.2em] text-mutedgrey">
            Total
          </p>
          <p className="mt-3 text-3xl font-light text-warmwhite">{total}</p>
        </div>
        {APPLICATION_STATUSES.map((status) => (
          <Link
            key={status}
            href={`/admin/applications?status=${encodeURIComponent(status)}`}
            className="border border-white/10 bg-charcoal/50 p-5 transition-colors hover:border-burnt/60"
          >
            <p className="text-[10px] uppercase tracking-[0.2em] text-mutedgrey">
              {status}
            </p>
            <p className="mt-3 text-3xl font-light text-warmwhite">
              {counts[status] ?? 0}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
