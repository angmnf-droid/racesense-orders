"use client";
import { useState } from "react";

type OrdineCreato = { order_number: string; client_token: string };

export default function NewOrderForm() {
  const vuoto = {
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    product: "",
    request_notes: "",
  };
  const [f, setF] = useState(vuoto);
  const [busy, setBusy] = useState(false);
  const [creato, setCreato] = useState<OrdineCreato | null>(null);

  function upd(k: keyof typeof vuoto, v: string) {
    setF((p) => ({ ...p, [k]: v }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setCreato(null);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(f),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert("Errore: " + (j.error || res.status));
        return;
      }
      setCreato(j.order);
      setF(vuoto);
    } catch {
      alert("Errore di rete: l'ordine non è stato creato");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h2>Nuovo ordine</h2>

      {creato && (
        <div
          style={{
            background: "#0f2a1d",
            border: "1px solid #2e7d4f",
            borderRadius: 8,
            padding: 12,
            marginBottom: 14,
          }}
        >
          <div style={{ marginBottom: 6 }}>Ordine creato</div>
          <div>
            Numero: <strong>{creato.order_number}</strong>
          </div>
          <div>
            PIN cliente: <strong>{creato.client_token}</strong>
          </div>
          <button
            type="button"
            className="ghost"
            style={{ width: "100%", marginTop: 10 }}
            onClick={() => window.location.replace("/admin?t=" + Date.now())}
          >
            Vai alla lista
          </button>
        </div>
      )}

      <label>Nome cliente</label>
      <input
        value={f.customer_name}
        onChange={(e) => upd("customer_name", e.target.value)}
        required
      />
      <label>Telefono / WhatsApp</label>
      <input
        value={f.customer_phone}
        onChange={(e) => upd("customer_phone", e.target.value)}
      />
      <label>Email cliente (per notifiche)</label>
      <input
        type="email"
        value={f.customer_email}
        onChange={(e) => upd("customer_email", e.target.value)}
      />
      <label>Prodotto</label>
      <input value={f.product} onChange={(e) => upd("product", e.target.value)} />
      <label>Richiesta del cliente</label>
      <textarea
        value={f.request_notes}
        onChange={(e) => upd("request_notes", e.target.value)}
      />
      <div style={{ marginTop: 12 }}>
        <button className="primary" style={{ width: "100%" }} disabled={busy}>
          {busy ? "Salvo…" : "Crea ordine"}
        </button>
      </div>
    </form>
  );
}
