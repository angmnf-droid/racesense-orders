import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function notifyClient(
  to: string | null | undefined,
  subject: string,
  text: string
) {
  if (!to) return;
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
