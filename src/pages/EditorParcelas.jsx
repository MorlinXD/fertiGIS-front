import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer } from "react-leaflet";
import L from "leaflet";

import ParcelasLayer from "../components/ParcelasLayer.jsx";
import DrawParcelaControl from "../components/DrawParcelaControl.jsx";

const API = "http://127.0.0.1:8000";

export default function EditorParcelas() {
  const [geo, setGeo] = useState(null);
  const [lote, setLote] = useState("1");
  const [nombre, setNombre] = useState("LOTE 01");
  const [map, setMap] = useState(null);
  const drawnGroup = useMemo(() => new L.FeatureGroup(), []);
  const lastLayerRef = useRef(null);

  const cargar = async () => {
    const r = await fetch(`${API}/parcelas`);
    const j = await r.json();
    setGeo(j);
  };

  useEffect(() => { cargar(); }, []);

  const guardar = async () => {
    if (!lastLayerRef.current) return alert("Dibuja un polígono primero.");
    const geom = lastLayerRef.current.toGeoJSON().geometry;

    const body = { lote: String(lote).trim(), nombre: nombre?.trim() || null, geom };

    const r = await fetch(`${API}/parcelas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    if (!r.ok) {
      const err = await r.json().catch(() => ({}));
      return alert(`Error: ${err.detail || r.statusText}`);
    }

    drawnGroup.clearLayers();
    lastLayerRef.current = null;
    await cargar();
    alert("Guardado ✅");
  };

  return (
    <div className="row" style={{ gap: 16 }}>
      <div className="card" style={{ flex: "0 0 360px" }}>
        <h2 style={{ marginTop: 0 }}>Editor de Parcelas</h2>
        <label>Lote</label>
        <input className="input" value={lote} onChange={(e) => setLote(e.target.value)} />
        <div style={{ height: 10 }} />
        <label>Nombre</label>
        <input className="input" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        <div style={{ height: 12 }} />
        <button className="btn" onClick={guardar} style={{ width: "100%" }}>
          Guardar polígono
        </button>
        <div style={{ height: 10 }} />
        <button className="btn" onClick={cargar} style={{ width: "100%" }}>
          Refrescar
        </button>

        <p style={{ opacity: 0.75, marginTop: 14 }}>
          Dibuja el lote con la herramienta del mapa. Guarda por lote (1..36).
        </p>
      </div>

      <div className="mapWrap" style={{ flex: "1 1 600px" }}>
        <MapContainer
          center={[-1.02, -79.46]}
          zoom={12}
          style={{ height: "100%", width: "100%" }}
          whenCreated={(m) => setMap(m)}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ParcelasLayer geojson={geo} />
          <DrawParcelaControl
            map={map}
            drawnGroup={drawnGroup}
            onCreated={(layer) => (lastLayerRef.current = layer)}
          />
        </MapContainer>
      </div>
    </div>
  );
}
