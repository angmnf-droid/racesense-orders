import { notFound } from "next/navigation";
import { serverSupabase } from "@/lib/supabase-server";
import StatusBar from "@/components/StatusBar";
import Chat from "@/components/Chat";
import StatusForm from "@/components/StatusForm";
import CopyLink from "@/components/CopyLink";

export const dynamic = "force-dynamic";

export default async function OrderDetail({ params }: { params: { id: string } }) {
  const sb = serverSupabase();
  const { data: order } = await sb.from("orders").select("*").eq("id", params.id).maybeSingle();
  if (!order) notFound();

  const { data: messages } = await sb
    .from("messages")
    .select("*")
    .eq("order_id", order.id)
    .order("created_at");

  const { data: tokenRow } = await sb
    .from("access_tokens")
    .select("token")
    .eq("order_id", order.id)
    .order("expires_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const base = process.env.NEXT_PUBLIC_BASE_URL || "https://racesense-orders.vercel.app";
  const clientLink = tokenRow ? `${base}/ordine/accesso?t=${tokenRow.token}` : null;

  return (
    <div className="card">
      <h2>{order.order_number}</h2>
      <div className="hint">{order.customer_name} — {order.customer_phone || ""}</div>
      <div className="hint">Prodotto: {order.product || "—"}</div>
      <div className="hint">Richiesta: {order.request_notes || "—"}</div>
      <div className="hint">PIN cliente: <strong>{order.client_token}</strong></div>
      {clientLink ? (
        <CopyLink link={clientLink} />
      ) : (
        <div className="hint">Link cliente non disponibile</div>
      )}
      <StatusBar status={order.status} />
      <StatusForm orderId={order.id} current={order.status} />
      <h2 style={{ marginTop: 18 }}>Chat</h2>
      <Chat messages={messages || []} sender="admin" orderId={order.id} />
    </div>
  );
}
