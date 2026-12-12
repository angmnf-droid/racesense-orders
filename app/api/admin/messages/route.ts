import { NextResponse } from "next/server";
import crypto from "crypto";
import { serverSupabase } from "@/lib/supabase-server";
import { notifyClient } from "@/lib/email";

export async function POST(req: Request) {
  const form = await req.formData();
  const orderId = form.get("order_id") as string;
  const body = (form.get("body") as string) || null;
  const file = form.get("file") as File | null;

  if (!orderId) return NextResponse.json({ error: "order_id mancante" }, { status: 400 });

  const sb = serverSupabase();
  let image_url: string | null = null;

  if (file && file.size > 0) {
    const ext = file.name.split(".").pop() || "jpg";
    const path = `${orderId}/${crypto.randomUUID()}.${ext}`;
    const { error: upErr } = await sb.storage
      .from("order-photos")
      .upload(path, file, { contentType: file.type });
    if (upErr) return NextResponse.json({ error: upErr.message }, { status: 500 });
    const { data: pub } = sb.storage.from("order-photos").getPublicUrl(path);
    image_url = pub.publicUrl;
  }

  const { error } = await sb
    .from("messages")
    .insert({ order_id: orderId, sender: "admin", body, image_url });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: order } = await sb
    .from("orders")
    .select("order_number, customer_email")
    .eq("id", orderId)
    .single();
  if (order) {
    await notifyClient(
      order.customer_email,
      `Nuovo messaggio su ordine ${order.order_number}`,
      body || "Ti è stata inviata un'immagine."
    );
  }

  return NextResponse.json({ ok: true });
}
