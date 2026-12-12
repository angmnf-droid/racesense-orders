"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const OPTIONS = [
  { value: "ricevuto", label: "Ricevuto" },
  { value: "in_progettazione", label: "In progettazione" },
  { value: "in_stampa", label: "In stampa" },
  { value: "post_processing", label: "Post-processing" },
  { value: "imballaggio", label: "Imballaggio" },
  { value: "spedito", label: "Spedito" },
  { value: "consegnato", label: "Consegnato" },
  { value: "in_attesa_conferma", label: "In attesa conferma" },
  { value: "modifica_richiesta", label: "Modifica richiesta" },
];

export default function StatusForm({ orderId, current }: { orderId: string; current: string }) {
  const router = useRouter();
  const [status, setStatus] = useState(current);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setBusy(false);
    if (!res.ok) {
      alert("Errore: " + (await res.json()).error);
      return;
    }
    router.refresh();
  }

  async function remove() {
    if (!confirm("Eliminare questo ordine? Non si torna indietro.")) return;
    setBusy(true);
    const res = await fetch(`/api/admin/orders/${orderId}`, { method: "DELETE" });
    setBusy(false);
    if (!res.ok) {
      alert("Errore: " + (await res.json()).error);
      return;
    }
    window.location.href = "/admin";
  }

  return (
    <div style={{ marginTop: 12 }}>
      <label>Stato</label>
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        {OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      <div className="row" style={{ marginTop: 12 }}>
        <button className="primary" onClick={save} disabled={busy}>Aggiorna stato</button>
        <button className="danger" onClick={remove} disabled={busy}>Elimina</button>
      </div>
    </div>
  );
}
