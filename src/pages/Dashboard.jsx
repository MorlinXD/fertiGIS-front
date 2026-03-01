export default function Dashboard() {
  return (
    <div className="row">
      <div className="card" style={{ flex: "1 1 360px" }}>
        <h2 style={{ marginTop: 0 }}>Dashboard</h2>
        <p style={{ opacity: 0.85 }}>
          Resumen del proyecto: parcelas, producción mensual, suelos y mapa.
        </p>
        <p style={{ opacity: 0.75 }}>
          Próximo: indicadores por lote (lbs/ha), alertas de “sin geometría” y reportes.
        </p>
      </div>
      <div className="card" style={{ flex: "1 1 360px" }}>
        <h3 style={{ marginTop: 0 }}>Atajos</h3>
        <ul style={{ margin: 0, opacity: 0.85 }}>
          <li>Mapa de lotes</li>
          <li>Editor de parcelas</li>
          <li>Simulador de fertilización</li>
        </ul>
      </div>
    </div>
  );
}
