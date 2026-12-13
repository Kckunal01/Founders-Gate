import {
  createAdminServiceClient,
  isServiceRoleConfigured,
} from "@/lib/supabase/server";
import { generateApplicationRef } from "@/lib/application/reference";
import { ApplicationPayload } from "@/lib/validation/application";
import { sendApplicationReceiptEmail } from "@/lib/email/send";

const DUPLICATE_COOLDOWN_DAYS = 30;

export type SubmitResult =
  | { ok: true }
  | { ok: false; status: 409 | 500; error: string };

export async function submitApplicationAtomically(
  payload: ApplicationPayload
): Promise<SubmitResult> {
  if (!isServiceRoleConfigured()) {
    return {
      ok: false,
      status: 500,
      error:
        "Application storage is not configured yet. Please set Supabase environment variables.",
    };
  }

  const supabase = createAdminServiceClient();
  const normalizedEmail = payload.email.trim().toLowerCase();

  // Check duplicate submission within cooldown window
  const cutoffIso = new Date(
    Date.now() - DUPLICATE_COOLDOWN_DAYS * 24 * 60 * 60 * 1000
  ).toISOString();

  const { data: existing, error: dupError } = await supabase
    .from("applications")
    .select("id")
    .ilike("email", normalizedEmail)
    .gte("created_at", cutoffIso)
    .limit(1);

  if (dupError) {
    return {
      ok: false,
      status: 500,
      error:
        "We could not submit your application. Your entries are still here; please try again.",
    };
  }

  if (existing && existing.length > 0) {
    return {
      ok: false,
      status: 409,
      error:
        "An application using these details may already have been submitted. Contact the Founders Gate team if you need help.",
    };
  }

  const applicationRef = generateApplicationRef();

  const { error: rpcError } = await supabase.rpc(
    "submit_founders_gate_application",
    {
      p_application_ref: applicationRef,
      p_full_name: payload.full_name,
      p_email: normalizedEmail,
      p_phone: payload.phone,
      p_linkedin_url: payload.linkedin_url,
      p_location: payload.location,
      p_company_name: payload.company_name,
      p_website: payload.website || null,
      p_startup_description: payload.startup_description,
      p_industry: payload.industry,
      p_role: payload.role,
      p_startup_stage: payload.startup_stage,
      p_looking_for: payload.looking_for,
      p_specific_needs: payload.specific_needs || null,
      p_preferred_connections: payload.preferred_connections,
      p_contribution_categories: payload.contribution_categories,
      p_contribution_description: payload.contribution_description || null,
      p_motivation: payload.motivation || null,
      p_requested_connections: payload.requested_connections ?? [],
    }
  );

  if (rpcError) {
    return {
      ok: false,
      status: 500,
      error:
        "We could not submit your application. Your entries are still here; please try again.",
    };
  }

  // Only fire receipt email after atomic DB commit succeeds
  await sendApplicationReceiptEmail(normalizedEmail, payload.full_name);

  return { ok: true };
}
