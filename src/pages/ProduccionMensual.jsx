import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000";

export default function ProduccionMensual() {
  const [data, setData] = useState([]);

  useEffect(() => {
    // Endpoint de prueba (ajustamos luego)
    fetch(`${API}/produccion/banano`)
      .then(res => res.json())
      .then(json => setData(json.items || []))
      .catch(() => setData([]));
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <h2>Producción mensual – Banano</h2>

      {data.length === 0 ? (
        <p>No hay datos cargados.</p>
      ) : (
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th>Lote</th>
              <th>Año</th>
              <th>Mes</th>
              <th>Producción (lbs)</th>
            </tr>
          </thead>
          <tbody>
            {data.map((r, i) => (
              <tr key={i}>
                <td>{r.lote}</td>
                <td>{r.anio}</td>
                <td>{r.mes}</td>
                <td>{r.produccion_total_lbs}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
