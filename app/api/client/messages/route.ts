import { NextResponse } from "next/server";
import crypto from "crypto";
import { serverSupabase } from "@/lib/supabase-server";
import { getClientSession } from "@/lib/session";

export async function POST(req: Request) {
  const orderId = getClientSession();
  if (!orderId) return NextResponse.json({ error: "non autenticato" }, { status: 401 });

  const form = await req.formData();
  const body = (form.get("body") as string) || null;
  const file = form.get("file") as File | null;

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
    .insert({ order_id: orderId, sender: "cliente", body, image_url });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true });
}
