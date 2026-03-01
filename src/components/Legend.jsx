export default function Legend({ title, ranges }) {
  return (
    <div className="card" style={{ position: "absolute", right: 16, bottom: 16, width: 240 }}>
      <div style={{ fontWeight: 700, marginBottom: 8 }}>{title}</div>
      {ranges.map((r, i) => (
        <div key={i} style={{ display: "flex", justifyContent: "space-between", opacity: 0.9 }}>
          <span>{r.label}</span>
          <span>{r.color}</span>
        </div>
      ))}
      <div style={{ marginTop: 8, fontSize: 12, opacity: 0.7 }}>
        (Leyenda simple por ahora; luego la hacemos automática por cuantiles.)
      </div>
    </div>
  );
}
