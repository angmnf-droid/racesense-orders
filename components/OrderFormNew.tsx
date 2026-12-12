import { serverSupabase } from "@/lib/supabase-server";
import NewOrderForm from "@/components/NewOrderForm";
import OrderList from "@/components/OrderList";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const sb = serverSupabase();
  const { data: orders } = await sb
    .from("orders")
    .select("id, order_number, customer_name, product, status")
    .order("created_at", { ascending: false });

  return (
    <div className="grid">
      <div>
        <NewOrderForm />
        <div className="card">
          <h2>Ordini</h2>
          <OrderList orders={orders || []} />
        </div>
      </div>
      <div>
        <div className="card">
          <h2>Dettaglio ordine</h2>
          <div className="empty">Seleziona un ordine dalla lista</div>
        </div>
      </div>
    </div>
  );
}
