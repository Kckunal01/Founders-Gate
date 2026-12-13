import { NextRequest, NextResponse } from "next/server";
import {
  createAdminServiceClient,
  isServiceRoleConfigured,
  verifyAdminSession,
} from "@/lib/supabase/server";
import { APPLICATION_STATUSES } from "@/lib/validation/application";

export async function GET(req: NextRequest) {
  const { authorized } = await verifyAdminSession();
  if (!authorized) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isServiceRoleConfigured()) {
    return NextResponse.json(
      { error: "Database service role not configured." },
      { status: 500 }
    );
  }

  const supabase = createAdminServiceClient();
  const { searchParams } = req.nextUrl;
  const search = (searchParams.get("search") || "").trim();
  const status = (searchParams.get("status") || "").trim();
  const stage = (searchParams.get("stage") || "").trim();
  const industry = (searchParams.get("industry") || "").trim();
  const location = (searchParams.get("location") || "").trim();
  const limit = Math.min(Math.max(Number(searchParams.get("limit") || "20"), 1), 100);
  const offset = Math.max(Number(searchParams.get("offset") || "0"), 0);

  let query = supabase
    .from("applications")
    .select(
      "id, application_ref, full_name, email, company_name, role, industry, startup_stage, location, status, spotlight_approved, created_at",
      { count: "exact" }
    )
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (status && APPLICATION_STATUSES.includes(status as (typeof APPLICATION_STATUSES)[number])) {
    query = query.eq("status", status);
  }
  if (stage) {
    query = query.eq("startup_stage", stage);
  }
  if (industry) {
    query = query.eq("industry", industry);
  }
  if (location) {
    query = query.ilike("location", `%${location}%`);
  }
  if (search) {
    const safe = search.replace(/[%_,]/g, "");
    query = query.or(
      `full_name.ilike.%${safe}%,email.ilike.%${safe}%,company_name.ilike.%${safe}%`
    );
  }

  const { data, count, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({
    items: data ?? [],
    total: count ?? 0,
    nextOffset: offset + (data?.length ?? 0),
    hasMore: offset + (data?.length ?? 0) < (count ?? 0),
  });
}
