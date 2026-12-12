export default function OrdineLogin() {
  return (
    <div className="card" style={{ maxWidth: 420, margin: "40px auto" }}>
      <h2>Portale cliente</h2>
      <p className="hint">
        Per vedere lo stato del tuo ordine apri il link che ti abbiamo inviato su WhatsApp.
        Se non lo trovi, scrivici e te ne mandiamo uno nuovo.
      </p>
      <a href="https://wa.me/393319268810" className="primary" style={{ display: "block", textAlign: "center", textDecoration: "none", marginTop: 12 }}>
        Scrivici su WhatsApp
      </a>
    </div>
  );
}
