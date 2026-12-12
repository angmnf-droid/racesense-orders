"use client";
import { useState } from "react";
import { browserSupabase } from "@/lib/supabase-browser";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const sb = browserSupabase();
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) {
      setErr(error.message);
      return;
    }
    document.cookie = "sb-admin=1; path=/; max-age=86400";
    window.location.href = "/admin";
  }

  return (
    <div className="card" style={{ maxWidth: 420, margin: "40px auto" }}>
      <h2>Accesso admin</h2>
      <form onSubmit={submit}>
        <label>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
        <label>Password</label>
        <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
        <div style={{ marginTop: 12 }}>
          <button className="primary" style={{ width: "100%" }}>Entra</button>
        </div>
      </form>
      {err && <div className="hint" style={{ color: "#fca5a5" }}>{err}</div>}
    </div>
  );
}
