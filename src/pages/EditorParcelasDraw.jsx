import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, FeatureGroup, GeoJSON } from "react-leaflet";
import { EditControl } from "react-leaflet-draw";
import "leaflet/dist/leaflet.css";
import "leaflet-draw/dist/leaflet.draw.css";

const API = "http://127.0.0.1:8000";

export default function EditorParcelasDraw() {
  const mapRef = useRef(null);
  const fgRef = useRef(null);

  const [lotes, setLotes] = useState([]);
  const [features, setFeatures] = useState([]); // todas con geom (para mostrar)
  const [selectedLote, setSelectedLote] = useState("");
  const [nombre, setNombre] = useState("");
  const [status, setStatus] = useState("");

  const center = useMemo(() => [-1.8, -79.53], []);

  // cargar lista de lotes + ubicaciones
  useEffect(() => {
    fetch(`${API}/parcelas/ubicaciones`)
      .then((r) => r.json())
      .then((d) => setLotes(d.items || []))
      .catch(() => setLotes([]));
  }, []);

  // cargar parcelas con geom para dibujarlas
  const reloadGeom = () => {
    fetch(`${API}/parcelas`)
      .then((r) => r.json())
      .then((d) => setFeatures(d.features || []))
      .catch(() => setFeatures([]));
  };

  useEffect(() => {
    reloadGeom();
  }, []);

  // ir al lote seleccionado (centroide)
  const gotoLote = (loteId) => {
    const x = lotes.find((i) => String(i.lote) === String(loteId));
    if (!x || x.lat == null || x.lon == null) return;
    const map = mapRef.current;
    if (!map) return;
    map.setView([Number(x.lat), Number(x.lon)], 16);
  };

  // al cambiar lote: autocompletar nombre + centrar
  useEffect(() => {
    if (!selectedLote) return;
    const found = lotes.find((x) => String(x.lote) === String(selectedLote));
    if (found?.nombre) setNombre(found.nombre);
    gotoLote(selectedLote);
  }, [selectedLote, lotes]);

  // limpiar capas dibujadas
  const clearDrawLayers = () => {
    if (fgRef.current) fgRef.current.clearLayers();
  };

  // guardar en DB (auto)
  const saveGeom = async (geom) => {
    if (!selectedLote) {
      setStatus("❌ Selecciona un lote antes de dibujar.");
      return;
    }

    setStatus("Guardando...");
    try {
      const res = await fetch(`${API}/parcelas`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lote: String(selectedLote).trim(),
          nombre: nombre || null,
          geom,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || "Error al guardar");
      setStatus(`✅ Guardado OK (Lote ${data.lote})`);
      reloadGeom();
    } catch (e) {
      setStatus(`❌ ${e.message}`);
    }
  };

  // cuando crea un polígono -> guarda automático y deja solo uno
  const onCreated = async (e) => {
    clearDrawLayers();
    fgRef.current.addLayer(e.layer);
    const geo = e.layer.toGeoJSON();
    await saveGeom(geo.geometry);
  };

  // cuando edita -> guarda automático el último
  const onEdited = async (e) => {
    let last = null;
    e.layers.eachLayer((layer) => {
      const geo = layer.toGeoJSON();
      last = geo.geometry;
    });
    if (last) await saveGeom(last);
  };

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h2 style={{ margin: 0 }}>Editor GIS Parcelas</h2>
          <div style={{ opacity: 0.7, marginTop: 6, fontSize: 13 }}>
            Selecciona un lote, dibuja/edita, y se guarda automáticamente en PostGIS.
          </div>
        </div>

        <div style={{
          background: "#0b1220",
          border: "1px solid #1f2a36",
          padding: "10px 12px",
          borderRadius: 14,
          color: "#fff",
          minWidth: 260
        }}>
          {status || "Listo"}
        </div>
      </div>

      <div style={{ height: 14 }} />

      <div style={{ display: "grid", gridTemplateColumns: "360px 1fr", gap: 14, minHeight: "calc(100vh - 170px)" }}>
        {/* Panel */}
        <div style={{ background: "#0b1220", border: "1px solid #1f2a36", borderRadius: 16, padding: 14 }}>
          <div style={{ fontWeight: 800, marginBottom: 10 }}>Seleccionar lote</div>

          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 6 }}>Lote</div>
            <select
              value={selectedLote}
              onChange={(e) => setSelectedLote(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid #1f2a36",
                background: "#0a1424",
                color: "#fff",
              }}
            >
              <option value="">Selecciona...</option>
              {lotes.map((x) => (
                <option key={x.lote} value={x.lote}>
                  {x.lote} — {x.nombre} {x.tiene_geom ? "✅" : "⚠️ sin geom"}
                </option>
              ))}
            </select>
          </div>

          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 12, opacity: 0.75, marginBottom: 6 }}>Nombre</div>
            <input
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej: LOTE 01"
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid #1f2a36",
                background: "#0a1424",
                color: "#fff",
                outline: "none"
              }}
            />
          </div>

          <div style={{ fontSize: 12, opacity: 0.75, lineHeight: 1.35 }}>
            <b>Uso:</b>
            <ul style={{ margin: "8px 0 0 18px" }}>
              <li>Selecciona lote</li>
              <li>Dibuja con el botón “polígono”</li>
              <li>Se guarda automático</li>
              <li>Para editar: usa el botón de edición</li>
            </ul>
          </div>
        </div>

        {/* Mapa */}
        <div style={{ background: "#0b1220", border: "1px solid #1f2a36", borderRadius: 16, overflow: "hidden" }}>
          <MapContainer
            center={center}
            zoom={11}
            style={{ height: "100%", width: "100%" }}
            whenCreated={(map) => (mapRef.current = map)}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

            {/* Parcelas existentes */}
            {features.map((f, i) => (
              <GeoJSON key={i} data={f} />
            ))}

            <FeatureGroup ref={fgRef}>
              <EditControl
                position="topright"
                onCreated={onCreated}
                onEdited={onEdited}
                draw={{
                  rectangle: false,
                  circle: false,
                  marker: false,
                  circlemarker: false,
                  polyline: false,
                }}
              />
            </FeatureGroup>
          </MapContainer>
        </div>
      </div>
    </div>
  );
}
