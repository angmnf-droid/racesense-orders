import { NextResponse } from "next/server";
import { serverSupabase } from "@/lib/supabase-server";
import { notifyClient } from "@/lib/email";

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { status } = await req.json();
  const sb = serverSupabase();
  const { data, error } = await sb
    .from("orders")
    .update({ status })
    .eq("id", params.id)
    .select("order_number, customer_email")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await notifyClient(
    data.customer_email,
    `Ordine ${data.order_number} aggiornato`,
    `Nuovo stato: ${status}`
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(_: Request, { params }: { params: { id: string } }) {
  const sb = serverSupabase();
  const { data, error } = await sb
    .from("orders")
    .delete()
    .eq("id", params.id)
    .select("id");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data || data.length === 0) {
    return NextResponse.json(
      { error: "Nessuna riga eliminata: permesso mancante o ordine inesistente" },
      { status: 409 }
    );
  }
  return NextResponse.json({ ok: true });
}
