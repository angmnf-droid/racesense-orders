import { NextResponse } from "next/server";
import { randomInt } from "crypto";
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

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Corpo non valido" }, { status: 400 });
  }

  const { customer_name, customer_phone, customer_email, product, request_notes } = body;
  if (!customer_name || String(customer_name).trim() === "") {
    return NextResponse.json({ error: "Nome cliente obbligatorio" }, { status: 400 });
  }

  const sb = serverSupabase();
  const anno = new Date().getFullYear();
  const prefisso = `RS-${anno}-`;

  const { data: ultimi, error: errLettura } = await sb
    .from("orders")
    .select("order_number")
    .like("order_number", `${prefisso}%`)
    .order("order_number", { ascending: false })
    .limit(1);

  if (errLettura) {
    return NextResponse.json({ error: errLettura.message }, { status: 500 });
  }

  const ultimo = ultimi?.[0]?.order_number;
  const ultimoNumero = ultimo ? parseInt(ultimo.slice(prefisso.length), 10) : 0;
  const progressivo = Number.isFinite(ultimoNumero) ? ultimoNumero + 1 : 1;

  const order_number = `${prefisso}${String(progressivo).padStart(4, "0")}`;
  const client_token = String(randomInt(1000, 10000));

  const { data, error } = await sb
    .from("orders")
    .insert({
      order_number,
      client_token,
      customer_name: String(customer_name).trim(),
      customer_phone: customer_phone || null,
      customer_email: customer_email || null,
      product: product || null,
      request_notes: request_notes || null,
      status: "ricevuto",
    })
    .select("id, order_number, client_token")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, order: data });
}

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
