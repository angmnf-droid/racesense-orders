import "./globals.css";

export const metadata = { title: "RaceSense — Gestione Ordini" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body>{children}</body>
    </html>
  );
}
