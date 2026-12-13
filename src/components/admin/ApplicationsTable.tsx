"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Loader2, Search } from "lucide-react";
import {
  APPLICATION_STATUSES,
  INDUSTRY_OPTIONS,
  STARTUP_STAGE_OPTIONS,
} from "@/lib/validation/application";

interface ApplicationRow {
  id: string;
  application_ref: string;
  full_name: string;
  email: string;
  company_name: string;
  role: string;
  industry: string;
  startup_stage: string;
  location: string;
  status: string;
  spotlight_approved: boolean;
  created_at: string;
}

export function ApplicationsTable({
  initialStatus = "",
}: {
  initialStatus?: string;
}) {
  const [items, setItems] = useState<ApplicationRow[]>([]);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState(initialStatus);
  const [stage, setStage] = useState("");
  const [industry, setIndustry] = useState("");
  const [location, setLocation] = useState("");

  const offsetRef = useRef(0);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const fetchBatch = useCallback(
    async (reset = false) => {
      if (loading) return;
      setLoading(true);
      const currentOffset = reset ? 0 : offsetRef.current;

      const params = new URLSearchParams();
      params.set("limit", "20");
      params.set("offset", String(currentOffset));
      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);
      if (stage) params.set("stage", stage);
      if (industry) params.set("industry", industry);
      if (location.trim()) params.set("location", location.trim());

      try {
        const res = await fetch(`/api/admin/applications?${params.toString()}`);
        if (!res.ok) {
          setLoading(false);
          return;
        }
        const data = await res.json();
        setItems((prev) => (reset ? data.items : [...prev, ...data.items]));
        setTotal(data.total ?? 0);
        setHasMore(Boolean(data.hasMore));
        offsetRef.current = data.nextOffset ?? 0;
      } finally {
        setLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [search, status, stage, industry, location]
  );

  // Refetch on filter changes
  useEffect(() => {
    const timer = setTimeout(() => {
      offsetRef.current = 0;
      fetchBatch(true);
    }, 220);
    return () => clearTimeout(timer);
  }, [fetchBatch]);

  // Fluid infinite scroll sentinel
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !loading && hasMore) {
          fetchBatch(false);
        }
      },
      { rootMargin: "240px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loading, fetchBatch]);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-mutedgrey" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, company..."
            aria-label="Search applications"
            className="w-full rounded-sm border border-white/10 bg-charcoal px-9 py-2.5 text-xs text-warmwhite placeholder:text-mutedgrey/60 focus:border-burnt focus:outline-none"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          aria-label="Filter by status"
          className="rounded-sm border border-white/10 bg-charcoal px-3 py-2.5 text-xs text-warmwhite focus:border-burnt focus:outline-none"
        >
          <option value="">All statuses</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={stage}
          onChange={(e) => setStage(e.target.value)}
          aria-label="Filter by stage"
          className="rounded-sm border border-white/10 bg-charcoal px-3 py-2.5 text-xs text-warmwhite focus:border-burnt focus:outline-none"
        >
          <option value="">All stages</option>
          {STARTUP_STAGE_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={industry}
          onChange={(e) => setIndustry(e.target.value)}
          aria-label="Filter by industry"
          className="rounded-sm border border-white/10 bg-charcoal px-3 py-2.5 text-xs text-warmwhite focus:border-burnt focus:outline-none"
        >
          <option value="">All industries</option>
          {INDUSTRY_OPTIONS.map((ind) => (
            <option key={ind} value={ind}>
              {ind}
            </option>
          ))}
        </select>

        <input
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Filter by location..."
          aria-label="Filter by location"
          className="rounded-sm border border-white/10 bg-charcoal px-3 py-2.5 text-xs text-warmwhite placeholder:text-mutedgrey/60 focus:border-burnt focus:outline-none"
        />
      </div>

      <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-mutedgrey">
        <span>
          Showing {items.length} of {total} applications
        </span>
        <a
          href="/api/admin/applications/export"
          className="text-burnt hover:underline"
        >
          Export CSV
        </a>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border border-white/10 bg-charcoal/50">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-white/10 bg-charcoal text-[10px] uppercase tracking-[0.2em] text-mutedgrey">
            <tr>
              <th className="px-4 py-3.5">Applicant</th>
              <th className="px-4 py-3.5">Company</th>
              <th className="px-4 py-3.5">Industry / Stage</th>
              <th className="px-4 py-3.5">Location</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-4 py-3.5">Submitted</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {items.map((row) => (
              <tr
                key={row.id}
                className="transition-colors hover:bg-white/[0.03]"
              >
                <td className="px-4 py-3.5">
                  <Link
                    href={`/admin/applications/${row.id}`}
                    className="font-medium text-warmwhite hover:text-burnt transition-colors block"
                  >
                    {row.full_name}
                  </Link>
                  <span className="text-[11px] text-mutedgrey">{row.email}</span>
                </td>
                <td className="px-4 py-3.5">
                  <div className="text-warmwhite">{row.company_name}</div>
                  <div className="text-[11px] text-mutedgrey">{row.role}</div>
                </td>
                <td className="px-4 py-3.5">
                  <div className="text-warmwhite">{row.industry}</div>
                  <div className="text-[11px] text-mutedgrey">
                    {row.startup_stage}
                  </div>
                </td>
                <td className="px-4 py-3.5 text-mutedgrey">{row.location}</td>
                <td className="px-4 py-3.5">
                  <span className="inline-block border border-white/15 px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] text-warmwhite">
                    {row.status}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-mutedgrey">
                  {new Date(row.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}

            {!loading && items.length === 0 && (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-mutedgrey"
                >
                  No applications match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Infinite scroll sentinel */}
      <div ref={sentinelRef} className="flex justify-center py-4">
        {loading && (
          <span className="inline-flex items-center gap-2 text-xs text-mutedgrey">
            <Loader2 className="h-4 w-4 animate-spin text-burnt" />
            Loading applications...
          </span>
        )}
      </div>
    </div>
  );
}
