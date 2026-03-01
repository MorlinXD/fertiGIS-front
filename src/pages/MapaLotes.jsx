import { useEffect, useState } from "react";
import { MapContainer, TileLayer, GeoJSON } from "react-leaflet";
import Legend from "../components/Legend.jsx";

const API = "http://127.0.0.1:8000";

export default function MapaLotes() {
  const [anio, setAnio] = useState(2021);
  const [mes, setMes] = useState(1);
  const [variable, setVariable] = useState("produccion_lbs_ha"); // ajusta a tu backend
  const [geo, setGeo] = useState(null);

  const cargar = async () => {
    const url = `${API}/mapa/lotes?anio=${anio}&mes=${mes}&variable=${encodeURIComponent(variable)}`;
    const r = await fetch(url);
    const j = await r.json();
    setGeo(j);
  };

  useEffect(() => { cargar(); }, []);

  // Estilo simple: sin colores específicos (luego lo hacemos por rangos)
  const style = () => ({ weight: 2, opacity: 1, fillOpacity: 0.25 });

  return (
    <div className="card" style={{ padding: 0, position: "relative" }}>
      <div style={{ padding: 14, borderBottom: "1px solid #1f2a36" }}>
        <div className="row" style={{ alignItems: "end" }}>
          <div style={{ width: 120 }}>
            <label className="miniLabel">Año</label>
            <input className="input" type="number" value={anio} onChange={(e) => setAnio(+e.target.value)} />
          </div>
          <div style={{ width: 120 }}>
            <label className="miniLabel">Mes</label>
            <input className="input" type="number" min="1" max="12" value={mes} onChange={(e) => setMes(+e.target.value)} />
          </div>
          <div style={{ minWidth: 280, flex: "1 1 280px" }}>
            <label className="miniLabel">Variable</label>
            <select className="input" value={variable} onChange={(e) => setVariable(e.target.value)}>
              <option value="produccion_lbs_ha">Producción (lbs/ha)</option>
              <option value="produccion_total_lbs">Producción total (lbs)</option>
              <option value="racimos_ha">Racimos/ha</option>
              <option value="peso_racimo">Peso racimo</option>
              <option value="manos_racimo">Manos/racimo</option>
            </select>
          </div>
          <button className="btn" onClick={cargar}>Actualizar</button>
        </div>
      </div>

      <div className="mapWrap" style={{ border: "none", borderRadius: 0 }}>
        <MapContainer center={[-1.02, -79.46]} zoom={12} style={{ height: "100%", width: "100%" }}>
          <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {geo && (
            <GeoJSON
              data={geo}
              style={style}
              onEachFeature={(feature, layer) => {
                const p = feature.properties || {};
                layer.bindPopup(
                  `<b>${p.nombre || "Sin nombre"}</b><br/>Lote: ${p.lote}<br/>Has: ${p.has ?? "N/A"}<br/>Valor: ${p[variable] ?? "N/A"}`
                );
              }}
            />
          )}
        </MapContainer>

        <Legend
          title="Leyenda"
          ranges={[
            { label: "Bajo", color: "—" },
            { label: "Medio", color: "—" },
            { label: "Alto", color: "—" },
          ]}
        />
        
      </div>
    </div>
    
  );
}
