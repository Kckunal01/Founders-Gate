import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  createAdminServiceClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/server";
import { ApplicationDetailActions } from "@/components/admin/ApplicationDetailActions";

export const dynamic = "force-dynamic";

export default async function AdminApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!isServiceRoleConfigured()) {
    notFound();
  }

  const { id } = await params;
  const supabase = createAdminServiceClient();

  const [appRes, connRes, actRes] = await Promise.all([
    supabase.from("applications").select("*").eq("id", id).single(),
    supabase
      .from("requested_connections")
      .select("*")
      .eq("application_id", id)
      .order("created_at", { ascending: true }),
    supabase
      .from("application_activity")
      .select("*")
      .eq("application_id", id)
      .order("created_at", { ascending: false }),
  ]);

  if (appRes.error || !appRes.data) {
    notFound();
  }

  const app = appRes.data;
  const connections = connRes.data ?? [];
  const activity = actRes.data ?? [];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <Link
            href="/admin/applications"
            className="text-[10px] uppercase tracking-[0.2em] text-mutedgrey hover:text-burnt"
          >
            ← Back to Applications
          </Link>
          <h1 className="mt-3 text-2xl sm:text-3xl font-light tracking-wide text-warmwhite">
            {app.full_name}
          </h1>
          <p className="mt-1 text-xs text-mutedgrey">
            Ref: <span className="text-warmwhite">{app.application_ref}</span> ·{" "}
            {app.email} · {app.phone} · {app.location}
          </p>
        </div>

        <span className="border border-burnt/70 px-3 py-1.5 text-[10px] uppercase tracking-[0.2em] text-warmwhite">
          {app.status}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left details */}
        <div className="lg:col-span-8 space-y-6">
          <section className="border border-white/10 bg-charcoal/50 p-6 space-y-4">
            <h2 className="text-[10px] uppercase tracking-[0.22em] text-burnt">
              Building &amp; Profile
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <p className="text-mutedgrey">Company</p>
                <p className="text-warmwhite mt-0.5">{app.company_name}</p>
              </div>
              <div>
                <p className="text-mutedgrey">Role / Stage / Industry</p>
                <p className="text-warmwhite mt-0.5">
                  {app.role} · {app.startup_stage} · {app.industry}
                </p>
              </div>
              <div>
                <p className="text-mutedgrey">LinkedIn</p>
                <a
                  href={app.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-burnt hover:underline mt-0.5 block truncate"
                >
                  {app.linkedin_url}
                </a>
              </div>
              <div>
                <p className="text-mutedgrey">Website</p>
                {app.website ? (
                  <a
                    href={app.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-burnt hover:underline mt-0.5 block truncate"
                  >
                    {app.website}
                  </a>
                ) : (
                  <p className="text-mutedgrey/60 mt-0.5">—</p>
                )}
              </div>
            </div>
            <div>
              <p className="text-xs text-mutedgrey">Description</p>
              <p className="mt-1 text-sm leading-relaxed text-warmwhite">
                {app.startup_description}
              </p>
            </div>
          </section>

          <section className="border border-white/10 bg-charcoal/50 p-6 space-y-4">
            <h2 className="text-[10px] uppercase tracking-[0.22em] text-burnt">
              Needs &amp; Preferred Network
            </h2>
            <div>
              <p className="text-xs text-mutedgrey mb-2">Looking For</p>
              <div className="flex flex-wrap gap-2">
                {(app.looking_for as string[]).map((item) => (
                  <span
                    key={item}
                    className="border border-white/15 px-2.5 py-1 text-xs text-warmwhite"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
            {app.specific_needs && (
              <div>
                <p className="text-xs text-mutedgrey">Specific Needs</p>
                <p className="mt-1 text-sm text-warmwhite">{app.specific_needs}</p>
              </div>
            )}
            <div>
              <p className="text-xs text-mutedgrey mb-2">Preferred Connections</p>
              <div className="flex flex-wrap gap-2">
                {(app.preferred_connections as string[]).map((item) => (
                  <span
                    key={item}
                    className="border border-white/15 px-2.5 py-1 text-xs text-warmwhite"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            {connections.length > 0 && (
              <div className="pt-3 border-t border-white/10">
                <p className="text-xs text-mutedgrey mb-3">
                  Requested Specific People ({connections.length})
                </p>
                <ul className="space-y-3">
                  {connections.map((conn) => (
                    <li
                      key={conn.id}
                      className="border border-white/10 bg-space/60 p-3 text-xs"
                    >
                      <p className="font-medium text-warmwhite">
                        {conn.person_name}
                      </p>
                      {conn.profile_url && (
                        <a
                          href={conn.profile_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-burnt hover:underline block mt-0.5"
                        >
                          {conn.profile_url}
                        </a>
                      )}
                      {conn.connection_reason && (
                        <p className="text-mutedgrey mt-1">
                          {conn.connection_reason}
                        </p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section className="border border-white/10 bg-charcoal/50 p-6 space-y-4">
            <h2 className="text-[10px] uppercase tracking-[0.22em] text-burnt">
              Contribution &amp; Motivation
            </h2>
            <div className="flex flex-wrap gap-2">
              {(app.contribution_categories as string[]).map((item) => (
                <span
                  key={item}
                  className="border border-white/15 px-2.5 py-1 text-xs text-warmwhite"
                >
                  {item}
                </span>
              ))}
            </div>
            {app.contribution_description && (
              <div>
                <p className="text-xs text-mutedgrey">How They Can Help</p>
                <p className="mt-1 text-sm text-warmwhite">
                  {app.contribution_description}
                </p>
              </div>
            )}
            {app.motivation && (
              <div>
                <p className="text-xs text-mutedgrey">Motivation</p>
                <p className="mt-1 text-sm text-warmwhite">{app.motivation}</p>
              </div>
            )}
          </section>
        </div>

        {/* Right actions & audit trail */}
        <div className="lg:col-span-4 space-y-6">
          <ApplicationDetailActions
            applicationId={app.id}
            initialStatus={app.status}
            initialSpotlight={Boolean(app.spotlight_approved)}
          />

          <section className="border border-white/10 bg-charcoal/50 p-6 space-y-4">
            <h2 className="text-[10px] uppercase tracking-[0.22em] text-mutedgrey">
              Activity Audit Trail
            </h2>
            <ul className="space-y-3 text-xs">
              {activity.map((item) => (
                <li
                  key={item.id}
                  className="border-l border-burnt/60 pl-3 py-0.5"
                >
                  <p className="text-warmwhite">{item.action}</p>
                  {item.notes && (
                    <p className="text-mutedgrey mt-0.5">{item.notes}</p>
                  )}
                  <p className="text-[10px] text-mutedgrey/70 mt-1">
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
