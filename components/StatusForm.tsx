"use client";
import { useState } from "react";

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
  const [status, setStatus] = useState(current);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert("Errore: " + (j.error || res.status));
        return;
      }
      window.location.replace("/admin?t=" + Date.now());
    } catch {
      alert("Errore di rete: lo stato non è stato aggiornato");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm("Eliminare questo ordine? Non si torna indietro.")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, { method: "DELETE" });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert("Errore: " + (j.error || res.status));
        return;
      }
      window.location.replace("/admin?t=" + Date.now());
    } catch {
      alert("Errore di rete: l'ordine non è stato eliminato");
    } finally {
      setBusy(false);
    }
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
