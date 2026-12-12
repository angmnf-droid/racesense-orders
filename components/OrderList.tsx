"use client";
import Link from "next/link";

const LABELS: Record<string, string> = {
  ricevuto: "Ricevuto",
  in_progettazione: "In progettazione",
  in_stampa: "In stampa",
  post_processing: "Post-processing",
  imballaggio: "Imballaggio",
  spedito: "Spedito",
  consegnato: "Consegnato",
  in_attesa_conferma: "In attesa conferma",
  modifica_richiesta: "Modifica richiesta",
};

export default function OrderList({ orders }: { orders: any[] }) {
  if (!orders.length) return <div className="empty">Nessun ordine</div>;

  return (
    <>
      {orders.map((o) => (
        <Link
          key={o.id}
          href={`/admin/ordini/${o.id}`}
          className="order-item"
          style={{ display: "block", textDecoration: "none", color: "inherit" }}
        >
          <div className="row" style={{ justifyContent: "space-between" }}>
            <strong>{o.order_number}</strong>
            <span className={`badge st-${o.status}`}>{LABELS[o.status]}</span>
          </div>
          <div className="hint">{o.customer_name} — {o.product || "—"}</div>
        </Link>
      ))}
    </>
  );
}
