"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Msg = {
  id: string;
  sender: "admin" | "cliente";
  body: string | null;
  image_url: string | null;
  decision: string | null;
  created_at: string;
};

export default function Chat({
  messages,
  sender,
  orderId,
}: {
  messages: Msg[];
  sender: "admin" | "cliente";
  orderId: string;
}) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim() && !file) return;
    setBusy(true);
    const fd = new FormData();
    fd.append("order_id", orderId);
    if (body.trim()) fd.append("body", body.trim());
    if (file) fd.append("file", file);
    const url = sender === "admin" ? "/api/admin/messages" : "/api/client/messages";
    const res = await fetch(url, { method: "POST", body: fd });
    setBusy(false);
    if (!res.ok) {
      alert("Errore: " + (await res.json()).error);
      return;
    }
    setBody("");
    setFile(null);
    router.refresh();
  }

  return (
    <div>
      <div className="chat">
        {messages.length === 0 && <div className="empty">Nessun messaggio</div>}
        {messages.map((m) => (
          <div key={m.id} className={`msg ${m.sender}`}>
            {m.body && <div>{m.body}</div>}
            {m.image_url && <img src={m.image_url} alt="Allegato" />}
            <div className="meta">
              {m.sender === "admin" ? "Tu" : "Cliente"} —{" "}
              {new Date(m.created_at).toLocaleString("it-IT")}
            </div>
          </div>
        ))}
      </div>
      <form onSubmit={send} style={{ marginTop: 10 }}>
        <label>Messaggio (o allegato)</label>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Scrivi al cliente..."
        />
        <div className="file-row">
          <label className="file-btn">
            {file ? file.name : "Nessun file selezionato"}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
          </label>
          <button className="primary send-btn" disabled={busy}>
            {busy ? "Invio…" : "Invio"}
          </button>
        </div>
      </form>
    </div>
  );
}
