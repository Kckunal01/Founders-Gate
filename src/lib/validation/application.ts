import { z } from "zod";

export const INDUSTRY_OPTIONS = [
  "SaaS",
  "AI / Machine Learning",
  "Fintech",
  "Healthtech",
  "Edtech",
  "E-commerce",
  "D2C / Consumer Brands",
  "Mobility / Transportation",
  "Agritech",
  "Climate / Sustainability",
  "Deeptech",
  "Hardware",
  "Media / Entertainment",
  "Gaming",
  "Web3",
  "Consulting / Services",
  "Marketplace",
  "Other",
] as const;

export const ROLE_OPTIONS = [
  "Founder",
  "Co-founder",
  "CEO",
  "Operator",
  "Early employee",
  "Investor",
  "Independent builder",
  "Other",
] as const;

export const STARTUP_STAGE_OPTIONS = [
  "Exploring",
  "Ideation",
  "Pre-MVP",
  "MVP",
  "Early traction",
  "Revenue generating",
  "Scaling",
  "Established",
  "Not currently building",
  "Investor / Operator / Enabler",
] as const;

export const LOOKING_FOR_OPTIONS = [
  "Angel investors",
  "VC introductions",
  "Fundraising guidance",
  "Government grants",
  "Debt financing",
  "Co-founder",
  "Hiring / talent",
  "Technical collaborators",
  "Mentors / experienced founders",
  "Industry experts",
  "Customer acquisition",
  "Enterprise connections",
  "Partnerships",
  "Distribution",
  "Market access",
  "Marketing",
  "Content / visibility",
  "PR",
  "Brand collaborations",
  "Product feedback",
  "General networking",
  "Learning from founders",
  "Exploring opportunities",
  "Other",
] as const;

export const PREFERRED_CONNECTION_OPTIONS = [
  "Founders",
  "Angel investors",
  "Venture capitalists",
  "Operators",
  "Industry experts",
  "Enterprise decision-makers",
  "Marketing specialists",
  "Technology specialists",
  "Mentors",
  "Potential customers",
  "Other",
] as const;

export const CONTRIBUTION_CATEGORY_OPTIONS = [
  "Founder experience",
  "Industry knowledge",
  "Investor connections",
  "Customer introductions",
  "Technical expertise",
  "Marketing / growth expertise",
  "Hiring / talent access",
  "Distribution opportunities",
  "Mentorship",
  "Partnerships",
  "Media / content",
  "Other",
] as const;

export const APPLICATION_STATUSES = [
  "Submitted",
  "Under Review",
  "Shortlisted",
  "Approved",
  "Rejected",
  "Waitlisted",
] as const;

export function normalizeUrl(value?: string | null): string | undefined {
  if (!value) return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function normalizePhone(value: string): string {
  const trimmed = value.trim();
  const hasPlus = trimmed.startsWith("+");
  const digits = trimmed.replace(/[^\d]/g, "");
  return hasPlus ? `+${digits}` : `+${digits}`;
}

const optionalHttpUrlSchema = z
  .string()
  .trim()
  .max(500, "URL must be under 500 characters.")
  .optional()
  .or(z.literal(""))
  .transform((val) => normalizeUrl(val))
  .refine(
    (val) => {
      if (!val) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    { message: "Enter a valid http or https URL." }
  );

const linkedInUrlSchema = z
  .string()
  .trim()
  .min(1, "LinkedIn profile URL is required.")
  .max(500, "URL must be under 500 characters.")
  .transform((val) => normalizeUrl(val) ?? "")
  .refine(
    (val) => {
      try {
        const parsed = new URL(val);
        const host = parsed.hostname.toLowerCase();
        return (
          (parsed.protocol === "http:" || parsed.protocol === "https:") &&
          (host === "linkedin.com" || host.endsWith(".linkedin.com"))
        );
      } catch {
        return false;
      }
    },
    { message: "Enter a valid LinkedIn profile URL (e.g. linkedin.com/in/...)." }
  );

export const requestedConnectionSchema = z.object({
  person_name: z
    .string()
    .trim()
    .min(1, "Name is required for any added connection.")
    .max(120, "Name must be 120 characters or fewer."),
  profile_url: optionalHttpUrlSchema,
  connection_reason: z
    .string()
    .trim()
    .max(300, "Reason must be 300 characters or fewer.")
    .optional()
    .or(z.literal("")),
});

export const applicationSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, "Enter your full name (2–120 characters).")
    .max(120, "Full name must be 120 characters or fewer."),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address.")
    .max(254, "Email is too long."),
  phone: z
    .string()
    .trim()
    .min(7, "Include country code and phone number.")
    .max(24, "Phone number is too long.")
    .refine((val) => /^\+?[1-9]\d{6,14}$/.test(val.replace(/[\s\-().]/g, "")), {
      message: "Enter a valid phone number with country code (e.g. +91 9876543210).",
    })
    .transform((val) => normalizePhone(val)),
  linkedin_url: linkedInUrlSchema,
  location: z
    .string()
    .trim()
    .min(2, "Enter your city, region, or country.")
    .max(160, "Location must be 160 characters or fewer."),
  company_name: z
    .string()
    .trim()
    .min(1, "Enter a company name or 'Independent / exploring'.")
    .max(160, "Company name must be 160 characters or fewer."),
  website: optionalHttpUrlSchema,
  startup_description: z
    .string()
    .trim()
    .min(10, "Describe what you are building in at least 10 characters.")
    .max(1000, "Description must be 1,000 characters or fewer."),
  industry: z.enum(INDUSTRY_OPTIONS, {
    errorMap: () => ({ message: "Select a valid industry." }),
  }),
  role: z.enum(ROLE_OPTIONS, {
    errorMap: () => ({ message: "Select a valid role." }),
  }),
  startup_stage: z.enum(STARTUP_STAGE_OPTIONS, {
    errorMap: () => ({ message: "Select a valid startup stage." }),
  }),
  looking_for: z
    .array(z.enum(LOOKING_FOR_OPTIONS))
    .min(1, "Select at least one priority.")
    .max(5, "Select up to 5 priorities."),
  specific_needs: z
    .string()
    .trim()
    .max(1000, "Specific needs must be 1,000 characters or fewer.")
    .optional()
    .or(z.literal("")),
  preferred_connections: z
    .array(z.enum(PREFERRED_CONNECTION_OPTIONS))
    .min(1, "Select at least one preferred connection category.")
    .max(11),
  requested_connections: z
    .array(requestedConnectionSchema)
    .max(5, "You can request up to 5 specific people.")
    .optional()
    .default([]),
  contribution_categories: z
    .array(z.enum(CONTRIBUTION_CATEGORY_OPTIONS))
    .min(1, "Select at least one way you can contribute.")
    .max(12),
  contribution_description: z
    .string()
    .trim()
    .max(1000, "Contribution description must be 1,000 characters or fewer.")
    .optional()
    .or(z.literal("")),
  motivation: z
    .string()
    .trim()
    .max(1000, "Motivation must be 1,000 characters or fewer.")
    .optional()
    .or(z.literal("")),
  // Honeypot field (must remain empty)
  company_fax: z.string().max(0).optional().or(z.literal("")),
});

export type ApplicationInput = z.input<typeof applicationSchema>;
export type ApplicationPayload = z.infer<typeof applicationSchema>;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];
