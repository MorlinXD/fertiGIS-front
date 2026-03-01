import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, GeoJSON } from "react-leaflet";
import L from "leaflet";
import "leaflet-draw";

const API = "http://127.0.0.1:8000";

export default function MapView() {
  const mapRef = useRef(null);
  const drawnRef = useRef(new L.FeatureGroup());
  const [geo, setGeo] = useState(null);
  const [lote, setLote] = useState("1");
  const [nombre, setNombre] = useState("LOTE 01");

  const cargarParcelas = async () => {
    const r = await fetch(`${API}/parcelas`);
    const j = await r.json();
    setGeo(j);
  };

  useEffect(() => {
    cargarParcelas();
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    drawnRef.current.addTo(map);

    const drawControl = new L.Control.Draw({
      edit: { featureGroup: drawnRef.current },
      draw: {
        polygon: true,
        rectangle: true,
        polyline: false,
        circle: false,
        circlemarker: false,
        marker: false
      }
    });

    map.addControl(drawControl);

    map.on(L.Draw.Event.CREATED, (e) => {
      drawnRef.current.clearLayers();
      drawnRef.current.addLayer(e.layer);
    });

    return () => {
      map.off(L.Draw.Event.CREATED);
      map.removeControl(drawControl);
    };
  }, []);

  const guardar = async () => {
    const layers = drawnRef.current.getLayers();
    if (!layers.length) return alert("Dibuja un polígono primero.");

    const geom = layers[0].toGeoJSON().geometry;

    const body = {
      lote: String(lote).trim(),
      nombre: nombre?.trim() || null,
      geom
    };

    const r = await fetch(`${API}/parcelas`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    if (!r.ok) {
      const err = await r.json().catch(() => ({}));
      return alert(`Error: ${err.detail || r.statusText}`);
    }

    drawnRef.current.clearLayers();
    await cargarParcelas();
    alert("Guardado ✅");
  };

  return (
    <div style={{ height: "100vh", display: "grid", gridTemplateColumns: "340px 1fr" }}>
      <div style={{ padding: 16, borderRight: "1px solid #333" }}>
        <h3 style={{ marginTop: 0 }}>Banano GIS</h3>

        <label>Lote</label>
        <input
          value={lote}
          onChange={(e) => setLote(e.target.value)}
          style={{ width: "100%", marginBottom: 10 }}
        />

        <label>Nombre</label>
        <input
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          style={{ width: "100%", marginBottom: 10 }}
        />

        <button onClick={guardar} style={{ width: "100%", padding: 10 }}>
          Guardar polígono
        </button>

        <button onClick={cargarParcelas} style={{ width: "100%", padding: 10, marginTop: 10 }}>
          Refrescar parcelas
        </button>

        <p style={{ opacity: 0.8, marginTop: 16 }}>
          Dibuja un polígono y guárdalo. Usa lote: 1..36
        </p>
      </div>

      <MapContainer
        center={[-1.02, -79.46]}  // Ajusta si quieres (zona Quevedo aprox)
        zoom={12}
        style={{ height: "100%", width: "100%" }}
        whenCreated={(map) => (mapRef.current = map)}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {geo && (
          <GeoJSON
            data={geo}
            onEachFeature={(feature, layer) => {
              const p = feature.properties || {};
              layer.bindPopup(
                `<b>${p.nombre || "Sin nombre"}</b><br/>Lote: ${p.lote}<br/>Has: ${p.has ?? "N/A"}`
              );
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}
