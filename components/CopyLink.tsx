"use client";
import { useState } from "react";

export default function CopyLink({ link }: { link: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copia il link:", link);
    }
  }

  return (
    <div style={{ marginTop: 10 }}>
      <label>Link per il cliente</label>
      <div className="hint" style={{ wordBreak: "break-all", marginBottom: 8 }}>{link}</div>
      <button className="ghost" onClick={copy} style={{ width: "100%" }}>
        {copied ? "Copiato!" : "Copia link cliente"}
      </button>
    </div>
  );
}
