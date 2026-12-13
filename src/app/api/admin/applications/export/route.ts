import { NextResponse } from "next/server";
import {
  createAdminServiceClient,
  isServiceRoleConfigured,
  verifyAdminSession,
} from "@/lib/supabase/server";

function csvEscape(value: unknown): string {
  const str = Array.isArray(value) ? value.join("; ") : String(value ?? "");
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

export async function GET() {
  const { authorized } = await verifyAdminSession();
  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isServiceRoleConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  const supabase = createAdminServiceClient();
  const { data, error } = await supabase
    .from("applications")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(2000);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const headers = [
    "application_ref",
    "status",
    "full_name",
    "email",
    "phone",
    "linkedin_url",
    "location",
    "company_name",
    "website",
    "industry",
    "role",
    "startup_stage",
    "looking_for",
    "preferred_connections",
    "contribution_categories",
    "created_at",
  ];

  const rows = (data ?? []).map((row) =>
    headers.map((key) => csvEscape((row as Record<string, unknown>)[key])).join(",")
  );
  const csv = [headers.join(","), ...rows].join("\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="founders-gate-applications-${new Date()
        .toISOString()
        .slice(0, 10)}.csv"`,
    },
  });
}
