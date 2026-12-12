import { Resend } from "resend";

export async function notifyClient(
  to: string | null | undefined,
  subject: string,
  text: string
) {
  if (!to || !process.env.RESEND_API_KEY) return;
  const resend = new Resend(process.env.RESEND_API_KEY);
  try {
    await resend.emails.send({
      from: process.env.RESEND_FROM || "ordini@racesense.shop",
      to,
      subject,
      text,
    });
  } catch (e) {
    console.error("email fallita", e);
  }
}
