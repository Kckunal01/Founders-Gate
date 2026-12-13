"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";
import { FoundersGateWordmark } from "@/components/ui/Wordmark";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";

export function AdminSignIn({
  isConfigured,
  unauthorizedEmail,
}: {
  isConfigured: boolean;
  unauthorizedEmail?: string | null;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setError("Supabase client environment variables are not configured.");
      return;
    }

    setLoading(true);
    const { error: signInErr } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setLoading(false);

    if (signInErr) {
      setError(signInErr.message);
      return;
    }

    router.refresh();
  };

  const handleSignOut = async () => {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-space text-warmwhite flex items-center justify-center px-5">
      <div className="w-full max-w-md border border-white/10 bg-charcoal/80 p-8 space-y-6">
        <div className="flex items-center justify-between">
          <FoundersGateWordmark size="sm" />
          <span className="text-[10px] uppercase tracking-[0.2em] text-mutedgrey">
            Admin
          </span>
        </div>

        {!isConfigured ? (
          <p className="text-xs leading-relaxed text-mutedgrey">
            Supabase authentication is not configured. Set{" "}
            <code className="text-warmwhite">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
            <code className="text-warmwhite">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>
            , <code className="text-warmwhite">SUPABASE_SERVICE_ROLE_KEY</code>,
            and <code className="text-warmwhite">ADMIN_EMAIL_ALLOWLIST</code>.
          </p>
        ) : unauthorizedEmail ? (
          <div className="space-y-4">
            <p className="text-xs leading-relaxed text-burnt">
              Signed in as {unauthorizedEmail}, which is not on the Founders Gate
              admin allowlist.
            </p>
            <Button variant="outline" onClick={handleSignOut}>
              Sign Out
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSignIn} className="space-y-4">
            <h1 className="text-lg font-light uppercase tracking-[0.2em]">
              Reviewer Sign In
            </h1>
            <TextField
              label="Admin Email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@foundersgate.co"
            />
            <TextField
              label="Password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
            {error && <p className="text-xs text-burnt">{error}</p>}
            <Button
              variant="continue"
              type="submit"
              disabled={loading}
              className="w-full"
            >
              {loading ? "Signing In..." : "Sign In"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
