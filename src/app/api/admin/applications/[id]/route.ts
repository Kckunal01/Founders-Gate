import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  createAdminServiceClient,
  isServiceRoleConfigured,
  verifyAdminSession,
} from "@/lib/supabase/server";
import { APPLICATION_STATUSES } from "@/lib/validation/application";

const patchSchema = z.object({
  status: z.enum(APPLICATION_STATUSES).optional(),
  notes: z.string().trim().max(2000).optional(),
  spotlight_approved: z.boolean().optional(),
});

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { authorized } = await verifyAdminSession();
  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isServiceRoleConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  const { id } = await context.params;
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
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json({
    application: appRes.data,
    requested_connections: connRes.data ?? [],
    activity: actRes.data ?? [],
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { authorized, user } = await verifyAdminSession();
  if (!authorized || !user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isServiceRoleConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = patchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const supabase = createAdminServiceClient();
  const { data: current, error: fetchError } = await supabase
    .from("applications")
    .select("id, status, spotlight_approved")
    .eq("id", id)
    .single();

  if (fetchError || !current) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 });
  }

  const updates: Record<string, unknown> = {};
  if (parsed.data.status && parsed.data.status !== current.status) {
    updates.status = parsed.data.status;
  }
  if (typeof parsed.data.spotlight_approved === "boolean") {
    updates.spotlight_approved = parsed.data.spotlight_approved;
  }

  if (Object.keys(updates).length > 0) {
    const { error: updateError } = await supabase
      .from("applications")
      .update(updates)
      .eq("id", id);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }
  }

  const actionParts: string[] = [];
  if (parsed.data.status && parsed.data.status !== current.status) {
    actionParts.push(`Status changed to ${parsed.data.status}`);
  }
  if (
    typeof parsed.data.spotlight_approved === "boolean" &&
    parsed.data.spotlight_approved !== current.spotlight_approved
  ) {
    actionParts.push(
      parsed.data.spotlight_approved
        ? "Flagged for People spotlight review"
        : "Removed from People spotlight flag"
    );
  }
  if (parsed.data.notes && actionParts.length === 0) {
    actionParts.push("Internal note added");
  }

  if (actionParts.length > 0 || parsed.data.notes) {
    await supabase.from("application_activity").insert({
      application_id: id,
      action: actionParts.join(" · ") || "Note",
      previous_status: current.status,
      new_status: parsed.data.status ?? current.status,
      notes: parsed.data.notes
        ? `[${user.email}] ${parsed.data.notes}`
        : `[${user.email}]`,
    });
  }

  return NextResponse.json({ success: true });
}
