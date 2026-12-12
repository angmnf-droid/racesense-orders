import { NextResponse } from "next/server";
import { serverSupabase } from "@/lib/supabase-server";
import { setClientSession } from "@/lib/session";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("t");
  if (!token) return NextResponse.redirect(new URL("/ordine", req.url));

  const sb = serverSupabase();
  const { data: row } = await sb
    .from("access_tokens")
    .select("order_id, expires_at, orders(order_number)")
    .eq("token", token)
    .maybeSingle();

  if (!row) return NextResponse.redirect(new URL("/ordine?e=link", req.url));
  if (new Date(row.expires_at) < new Date())
    return NextResponse.redirect(new URL("/ordine?e=scaduto", req.url));

  setClientSession(row.order_id);
  await sb
    .from("access_tokens")
    .update({ used_at: new Date().toISOString() })
    .eq("token", token);

  const numero = (row as any).orders?.order_number || "";
  return NextResponse.redirect(
    new URL(`/ordine/${encodeURIComponent(numero)}`, req.url)
  );
}
