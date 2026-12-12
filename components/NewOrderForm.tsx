"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewOrderForm() {
  const router = useRouter();
  const [f, setF] = useState({
    order_number: "",
    client_token: "",
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    product: "",
    request_notes: "",
  });
  const [busy, setBusy] = useState(false);

  function upd(k: string, v: string) {
    setF((p) => ({ ...p, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const res = await fetch("/api/admin/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(f),
    });
    setBusy(false);
    if (!res.ok) {
      alert("Errore: " + (await res.json()).error);
      return;
    }
    setF({
      order_number: "",
      client_token: "",
      customer_name: "",
      customer_phone: "",
      customer_email: "",
      product: "",
      request_notes: "",
    });
    router.refresh();
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>Nuovo ordine</h2>
      <label>Numero ordine</label>
      <input value={f.order_number} onChange={(e) => upd("order_number", e.target.value)} required />
      <label>PIN cliente (accesso)</label>
      <input value={f.client_token} onChange={(e) => upd("client_token", e.target.value)} required />
      <label>Nome cliente</label>
      <input value={f.customer_name} onChange={(e) => upd("customer_name", e.target.value)} required />
      <label>Telefono / WhatsApp</label>
      <input value={f.customer_phone} onChange={(e) => upd("customer_phone", e.target.value)} />
      <label>Email cliente (per notifiche)</label>
      <input type="email" value={f.customer_email} onChange={(e) => upd("customer_email", e.target.value)} />
      <label>Prodotto</label>
      <input value={f.product} onChange={(e) => upd("product", e.target.value)} />
      <label>Richiesta del cliente</label>
      <textarea value={f.request_notes} onChange={(e) => upd("request_notes", e.target.value)} />
      <div style={{ marginTop: 12 }}>
        <button className="primary" style={{ width: "100%" }} disabled={busy}>
          {busy ? "Salvo…" : "Crea ordine"}
        </button>
      </div>
    </form>
  );
}
