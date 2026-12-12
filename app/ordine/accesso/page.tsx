"use client";
import { useEffect } from "react";

export default function Accesso() {
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("t");
    if (t) window.location.href = `/api/client/access?t=${encodeURIComponent(t)}`;
    else window.location.href = "/ordine";
  }, []);

  return (
    <div className="card" style={{ maxWidth: 420, margin: "40px auto" }}>
      <div className="empty">Accesso in corso…</div>
    </div>
  );
}
