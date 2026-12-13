import React from "react";
import { ApplicationsTable } from "@/components/admin/ApplicationsTable";

export const dynamic = "force-dynamic";

export default async function AdminApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-5">
        <p className="text-[10px] uppercase tracking-[0.24em] text-burnt mb-2">
          Curation Queue
        </p>
        <h1 className="text-2xl font-light uppercase tracking-[0.16em]">
          Applications
        </h1>
      </div>

      <ApplicationsTable initialStatus={status ?? ""} />
    </div>
  );
}
