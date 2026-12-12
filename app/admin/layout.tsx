export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="top">
        <h1>RaceSense — Gestione Ordini</h1>
        <div className="row" style={{ width: "100%" }}>
          <a href="/admin" className="tab">Ordini</a>
          <form action="/api/admin/logout" method="post">
            <button className="ghost">Esci</button>
          </form>
        </div>
      </header>
      <main>{children}</main>
    </>
  );
}
