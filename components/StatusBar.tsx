const STEPS = [
  "ricevuto",
  "in_progettazione",
  "in_stampa",
  "post_processing",
  "imballaggio",
  "spedito",
  "consegnato",
];

export default function StatusBar({ status }: { status: string }) {
  const idx = STEPS.indexOf(status);
  return (
    <div className="statusbar">
      {STEPS.map((s, i) => (
        <div key={s} className={`step ${idx >= 0 && i <= idx ? "done" : ""}`} />
      ))}
    </div>
  );
}
