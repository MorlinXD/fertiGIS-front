import { useEffect, useState } from "react";

const API = "http://127.0.0.1:8000";

export default function ParcelasTabla() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch(`${API}/parcelas/todas`)
      .then(res => res.json())
      .then(json => setData(json.items || []));
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <h2>Parcelas</h2>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th>Lote</th>
            <th>Nombre</th>
            <th>Has</th>
            <th>Geometría</th>
          </tr>
        </thead>
        <tbody>
          {data.map(p => (
            <tr key={p.lote}>
              <td>{p.lote}</td>
              <td>{p.nombre}</td>
              <td>{p.has}</td>
              <td>{p.tiene_geom ? "✔️" : "❌"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
