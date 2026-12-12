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
