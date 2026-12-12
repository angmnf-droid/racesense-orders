import { redirect } from "next/navigation";
import { serverSupabase } from "@/lib/supabase-server";
import { getClientSession } from "@/lib/session";
import StatusBar from "@/components/StatusBar";
import Chat from "@/components/Chat";

export const dynamic = "force-dynamic";

const LABELS: Record<string, string> = {
  ricevuto: "Ricevuto",
  in_progettazione: "In progettazione",
  in_stampa: "In stampa",
  post_processing: "Post-processing",
  imballaggio: "Imballaggio",
  spedito: "Spedito",
  consegnato: "Consegnato",
  in_attesa_conferma: "In attesa di conferma",
  modifica_richiesta: "Modifica richiesta",
};

export default async function PortaleCliente({ params }: { params: { numero: string } }) {
  const orderId = getClientSession();
  if (!orderId) redirect("/ordine");

  const sb = serverSupabase();
  const { data: order } = await sb
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .maybeSingle();

  if (!order) redirect("/ordine");

  const { data: messages } = await sb
    .from("messages")
    .select("*")
    .eq("order_id", order.id)
    .order("created_at");

  return (
    <main>
      <header className="top">
        <h1>RaceSense — Il tuo ordine</h1>
      </header>
      <div className="card">
        <h2>{order.order_number}</h2>
        <div className="hint">Prodotto: {order.product || "—"}</div>
        <div className="hint">
          Stato: <span className={`badge st-${order.status}`}>{LABELS[order.status] || order.status}</span>
        </div>
        <StatusBar status={order.status} />
        <h2 style={{ marginTop: 18 }}>Chat</h2>
        <Chat messages={messages || []} sender="cliente" orderId={order.id} />
      </div>
    </main>
  );
}
