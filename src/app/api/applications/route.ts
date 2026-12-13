import { NextRequest, NextResponse } from "next/server";
import { applicationSchema } from "@/lib/validation/application";
import { checkSubmissionRateLimit } from "@/lib/application/rate-limit";
import { submitApplicationAtomically } from "@/lib/application/submit";

const MAX_BODY_BYTES = 32 * 1024; // 32 KB strict request limit

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  try {
    const contentLength = Number(req.headers.get("content-length") || "0");
    if (contentLength > MAX_BODY_BYTES) {
      return NextResponse.json(
        { success: false, error: "Request payload too large." },
        { status: 413 }
      );
    }

    const rawText = await req.text();
    if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
      return NextResponse.json(
        { success: false, error: "Request payload too large." },
        { status: 413 }
      );
    }

    let body: unknown;
    try {
      body = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON payload." },
        { status: 400 }
      );
    }

    const parsed = applicationSchema.safeParse(body);
    if (!parsed.success) {
      const fields: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = issue.path.join(".") || "form";
        if (!fields[key]) {
          fields[key] = issue.message;
        }
      }
      return NextResponse.json(
        {
          success: false,
          error: "Please check the highlighted fields.",
          fields,
        },
        { status: 400 }
      );
    }

    // Honeypot check: return generic 201 silently or reject without tipping off bots
    if (parsed.data.company_fax && parsed.data.company_fax.length > 0) {
      return NextResponse.json(
        { success: true, message: "Application received." },
        { status: 201 }
      );
    }

    const ip = getClientIp(req);
    const rateOk = checkSubmissionRateLimit(ip, parsed.data.email);
    if (!rateOk) {
      return NextResponse.json(
        {
          success: false,
          error: "Please wait a moment before trying again.",
        },
        { status: 429 }
      );
    }

    const result = await submitApplicationAtomically(parsed.data);
    if (!result.ok) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: result.status }
      );
    }

    return NextResponse.json(
      { success: true, message: "Application received." },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        error:
          "We could not submit your application. Your entries are still here; please try again.",
      },
      { status: 500 }
    );
  }
}
