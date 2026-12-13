import { Resend } from "resend";

export async function sendApplicationReceiptEmail(toEmail: string, fullName: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail =
    process.env.APPLICATION_FROM_EMAIL || "Founders Gate <applications@foundersgate.co>";

  if (!apiKey) {
    return { sent: false, skipped: true };
  }

  try {
    const resend = new Resend(apiKey);
    const firstName = fullName.split(/\s+/)[0] || "Builder";

    await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      subject: "We’ve received your Founders Gate application",
      html: `
        <div style="background-color:#050607;color:#F1EEE7;font-family:Arial,Helvetica,sans-serif;padding:48px 32px;max-width:560px;margin:0 auto;">
          <div style="letter-spacing:0.28em;font-size:12px;text-transform:uppercase;margin-bottom:36px;">
            FOUNDERS <span style="color:#E85B19;font-style:italic;">GATE</span>
          </div>
          <h1 style="font-size:24px;font-weight:400;letter-spacing:0.08em;text-transform:uppercase;margin:0 0 18px 0;">
            Application Received
          </h1>
          <p style="font-size:15px;line-height:1.65;color:#F1EEE7;margin:0 0 16px 0;">
            ${firstName}, thank you for applying to Founders Gate.
          </p>
          <p style="font-size:14px;line-height:1.65;color:#96999B;margin:0 0 24px 0;">
            We’ve received your details and our team will review your application. Please note that submitting an application does not confirm acceptance — every member is reviewed carefully for mutual fit and real contribution.
          </p>
          <p style="font-size:14px;line-height:1.65;color:#96999B;margin:0 0 32px 0;">
            We’ll get back to you soon.
          </p>
          <div style="border-top:1px solid #263D49;padding-top:20px;font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#96999B;">
            A NETWORK FOR PEOPLE BUILDING BUSINESSES
          </div>
        </div>
      `,
    });

    return { sent: true, skipped: false };
  } catch (error) {
    // Email failure must never roll back a committed application
    console.error("Receipt email delivery failed:", error instanceof Error ? error.message : "unknown");
    return { sent: false, skipped: false };
  }
}
