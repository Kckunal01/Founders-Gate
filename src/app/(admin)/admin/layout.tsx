import React from "react";
import Link from "next/link";
import {
  isSupabaseConfigured,
  verifyAdminSession,
} from "@/lib/supabase/server";
import { FoundersGateWordmark } from "@/components/ui/Wordmark";
import { AdminSignIn } from "@/components/admin/AdminSignIn";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const configured = isSupabaseConfigured();
  const { authorized, user } = await verifyAdminSession();

  if (!configured || !authorized) {
    return (
      <AdminSignIn
        isConfigured={configured}
        unauthorizedEmail={user?.email ?? null}
      />
    );
  }

  return (
    <div className="min-h-screen bg-space text-warmwhite">
      <header className="border-b border-white/10 bg-charcoal/60 backdrop-blur-md sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-8">
            <Link href="/admin" aria-label="Founders Gate Admin Home">
              <FoundersGateWordmark size="sm" />
            </Link>
            <nav className="flex items-center gap-6 text-[10px] uppercase tracking-[0.2em]">
              <Link
                href="/admin"
                className="text-mutedgrey hover:text-warmwhite transition-colors"
              >
                Overview
              </Link>
              <Link
                href="/admin/applications"
                className="text-mutedgrey hover:text-warmwhite transition-colors"
              >
                Applications
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-4 text-[10px] uppercase tracking-[0.18em] text-mutedgrey">
            <span className="hidden sm:inline">{user?.email}</span>
            <Link href="/" className="text-burnt hover:underline">
              Public Site ↗
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">{children}</main>
    </div>
  );
}
