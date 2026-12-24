import { Resend } from "resend";

// Made on first send, not when this file loads: building the site (Vercel previews have no RESEND_API_KEY) imports
// this file, and new Resend() throws without a key.
let resend: Resend | null = null;
function client(): Resend {
  if (!resend) resend = new Resend(process.env.RESEND_API_KEY);
  return resend;
}

const FROM_ADDRESS = "UrNextMove <onboarding@resend.dev>";

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}) {
  try {
    await client().emails.send({
      from: FROM_ADDRESS,
      to,
      subject,
      html,
    });
  } catch (err) {
    console.error("Failed to send email:", err);
  }
}
