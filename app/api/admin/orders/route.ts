import { NextResponse } from "next/server";
import crypto from "crypto";
import { serverSupabase } from "@/lib/supabase-server";

export async function GET() {
  const sb = serverSupabase();
  const { data, error } = await sb
    .from("orders")
    .select("id, order_number, customer_name, product, status, created_at")
    .order("created_at", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const body = await req.json();
  const {
    order_number,
    client_token,
    customer_name,
    customer_phone,
    customer_email,
    product,
    request_notes,
  } = body;

  if (!order_number || !client_token || !customer_name) {
    return NextResponse.json(
      { error: "numero, PIN e nome obbligatori" },
      { status: 400 }
    );
  }

  const sb = serverSupabase();
  const { data, error } = await sb
    .from("orders")
    .insert({
      order_number,
      client_token,
      customer_name,
      customer_phone,
      customer_email,
      product,
      request_notes,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const token = crypto.randomUUID().replace(/-/g, "");
  await sb.from("access_tokens").insert({
    token,
    order_id: data.id,
    expires_at: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString(),
  });

  const base = process.env.NEXT_PUBLIC_BASE_URL || "";
  const access_link = `${base}/ordine/accesso?t=${token}`;

  return NextResponse.json({ ...data, access_link });
}
