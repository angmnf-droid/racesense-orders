import { NextResponse } from "next/server";
import { serverSupabase } from "@/lib/supabase-server";
import { notifyClient } from "@/lib/email";

const STATI = [
  "ricevuto",
  "in_progettazione",
  "in_stampa",
  "post_processing",
  "imballaggio",
  "spedito",
  "consegnato",
  "in_attesa_conferma",
  "modifica_richiesta",
];

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const body = await req.json().catch(() => null);
  const status = body?.status;

  if (!status || !STATI.includes(status)) {
    return NextResponse.json({ error: "Stato non valido" }, { status: 400 });
  }

  const sb = serverSupabase();
  const { data, error } = await sb
    .from("orders")
    .update({ status })
    .eq("id", params.id)
    .select("order_number, customer_email");

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data || data.length === 0) {
    return NextResponse.json({ error: "Ordine non trovato" }, { status: 404 });
  }

  const ordine = data[0];
  try {
    await notifyClient(
      ordine.customer_email,
      `Ordine ${ordine.order_number} aggiornato`,
      `Nuovo stato: ${status}`
    );
  } catch (e) {
    console.error("notifica fallita", e);
  }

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
