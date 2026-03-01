import { useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, TileLayer, GeoJSON } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const API = "http://127.0.0.1:8000";

// Variables para el selector (debe coincidir con el backend)
const VARS = [
  { key: "ph", label: "pH", unit: "" },
  { key: "mo", label: "Materia orgánica", unit: "%" },
  { key: "arena", label: "Arena", unit: "%" },
  { key: "limo", label: "Limo", unit: "%" },
  { key: "arcilla", label: "Arcilla", unit: "%" },
  { key: "nh4", label: "NH4", unit: "ppm" },
  { key: "p", label: "Fósforo (P)", unit: "ppm" },
  { key: "k", label: "Potasio (K)", unit: "meq/100g" },
  { key: "ca", label: "Calcio (Ca)", unit: "meq/100g" },
  { key: "mg", label: "Magnesio (Mg)", unit: "meq/100g" },
  { key: "zn", label: "Zinc (Zn)", unit: "ppm" },
  { key: "cu", label: "Cobre (Cu)", unit: "ppm" },
  { key: "fe", label: "Hierro (Fe)", unit: "ppm" },
  { key: "mn", label: "Manganeso (Mn)", unit: "ppm" },
  { key: "b", label: "Boro (B)", unit: "ppm" },
  { key: "s", label: "Azufre (S)", unit: "ppm" },
  { key: "alertas", label: "Alertas", unit: "" },
];

// Paleta (5 clases): bajo -> alto
const COLORS = ["#22c55e", "#a3e635", "#facc15", "#fb923c", "#ef4444"];

function quantiles(values, k = 5) {
  const arr = values.filter(v => v != null && !Number.isNaN(v)).sort((a,b) => a-b);
  if (arr.length === 0) return null;
  const q = [];
  for (let i = 1; i < k; i++) {
    const pos = (arr.length - 1) * (i / k);
    const base = Math.floor(pos);
    const rest = pos - base;
    const val = arr[base] + (arr[Math.min(base + 1, arr.length - 1)] - arr[base]) * rest;
    q.push(val);
  }
  return q; // 4 cortes para 5 clases
}

function colorFor(value, cuts) {
  if (value == null || Number.isNaN(value)) return "#334155"; // sin dato
  if (!cuts) return COLORS[0];
  if (value <= cuts[0]) return COLORS[0];
  if (value <= cuts[1]) return COLORS[1];
  if (value <= cuts[2]) return COLORS[2];
  if (value <= cuts[3]) return COLORS[3];
  return COLORS[4];
}

export default function MapaSuelos() {
  const mapRef = useRef(null);

  const [fc, setFc] = useState(null);
  const [lotes, setLotes] = useState([]);
  const [selectedLote, setSelectedLote] = useState("");

  const [varKey, setVarKey] = useState("ph");
  const [cuts, setCuts] = useState(null);

  const center = useMemo(() => [-1.8, -79.53], []);

  // cargar ubicaciones para “ir al lote”
  useEffect(() => {
    fetch(`${API}/parcelas/ubicaciones`)
      .then(r => r.json())
      .then(d => setLotes(d.items || []))
      .catch(() => setLotes([]));
  }, []);

  // cargar geojson según variable
  const load = (v) => {
    fetch(`${API}/mapa/suelos?var=${encodeURIComponent(v)}`)
      .then(r => r.json())
      .then(d => {
        setFc(d);
        const vals = (d.features || []).map(f => Number(f?.properties?.valor));
        setCuts(quantiles(vals, 5));
      })
      .catch(() => {
        setFc({ type: "FeatureCollection", features: [] });
        setCuts(null);
      });
  };

  useEffect(() => {
    load(varKey);
  }, [varKey]);

  const style = (feature) => {
    const v = Number(feature?.properties?.valor);
    return {
      color: "#0b1220",
      weight: 1,
      fillColor: colorFor(v, cuts),
      fillOpacity: 0.75,
    };
  };

  const onEachFeature = (feature, layer) => {
    const p = feature.properties || {};
    const unit = p.unit ? ` ${p.unit}` : "";
    const det = p.alertas_detalle || {};

    const popup = `
<b>${p.nombre || ""} (Lote ${p.lote})</b><br/>
<b>${p.label}:</b> ${p.valor ?? "—"}${unit}<br/>
<hr/>
<b>Textura:</b> Arena ${p.arena ?? "—"}% | Limo ${p.limo ?? "—"}% | Arcilla ${p.arcilla ?? "—"}%<br/>
<b>Macro:</b> pH ${p.ph ?? "—"} | MO ${p.mo ?? "—"} | P ${p.p ?? "—"} | K ${p.k ?? "—"}<br/>
<b>Micro:</b> Zn ${p.zn ?? "—"} | Cu ${p.cu ?? "—"} | Fe ${p.fe ?? "—"} | Mn ${p.mn ?? "—"} | B ${p.b ?? "—"} | S ${p.s ?? "—"}<br/>
<hr/>
<b>Alertas:</b> ${p.alertas_count ?? 0}<br/>
pH fuera rango: ${det.ph_fuera_rango ? "Sí" : "No"} | MO baja: ${det.mo_baja ? "Sí" : "No"} | P bajo: ${det.p_bajo ? "Sí" : "No"} | K bajo: ${det.k_bajo ? "Sí" : "No"}<br/>
`;
    layer.bindPopup(popup);
  };

  const gotoLote = (loteId) => {
    const x = lotes.find(i => String(i.lote) === String(loteId));
    if (!x || x.lat == null || x.lon == null) return;
    const map = mapRef.current;
    if (!map) return;
    map.setView([Number(x.lat), Number(x.lon)], 16);
  };

  const metaLabel = fc?.meta?.label || (VARS.find(v => v.key === varKey)?.label ?? "Variable");
  const metaUnit = fc?.meta?.unit || (VARS.find(v => v.key === varKey)?.unit ?? "");

  return (
    <div style={{ padding: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h2 style={{ margin: 0 }}>Mapa de Suelos</h2>
          <div style={{ opacity: 0.7, marginTop: 6, fontSize: 13 }}>
            Variable: <b>{metaLabel}</b>{metaUnit ? ` (${metaUnit})` : ""}
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          {/* Selector variable */}
          <select
            value={varKey}
            onChange={(e) => setVarKey(e.target.value)}
            style={selectStyle}
          >
            {VARS.map(v => (
              <option key={v.key} value={v.key}>{v.label}</option>
            ))}
          </select>

          {/* Ir al lote */}
          <select
            value={selectedLote}
            onChange={(e) => {
              setSelectedLote(e.target.value);
              gotoLote(e.target.value);
            }}
            style={selectStyle}
          >
            <option value="">📍 Ir a un lote...</option>
            {lotes.map(x => (
              <option key={x.lote} value={x.lote}>
                {x.lote} — {x.nombre} {x.tiene_geom ? "✅" : "⚠️ sin geom"}
              </option>
            ))}
          </select>

          <Legend cuts={cuts} unit={metaUnit} />
        </div>
      </div>

      <div style={{ height: 14 }} />

      <div style={mapCard}>
        <MapContainer
          center={center}
          zoom={11}
          style={{ height: "100%", width: "100%" }}
          whenCreated={(map) => (mapRef.current = map)}
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          {fc && <GeoJSON data={fc} style={style} onEachFeature={onEachFeature} />}
        </MapContainer>
      </div>
    </div>
  );
}

const selectStyle = {
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid #1f2a36",
  background: "#0b1220",
  color: "#fff",
  minWidth: 240,
};

const mapCard = {
  borderRadius: 16,
  overflow: "hidden",
  border: "1px solid #1f2a36",
  background: "#0b1220",
  height: "calc(100vh - 170px)",
};

function Legend({ cuts, unit }) {
  const u = unit ? ` ${unit}` : "";
  const labels = cuts
    ? [
        `≤ ${cuts[0].toFixed(2)}${u}`,
        `≤ ${cuts[1].toFixed(2)}${u}`,
        `≤ ${cuts[2].toFixed(2)}${u}`,
        `≤ ${cuts[3].toFixed(2)}${u}`,
        `> ${cuts[3].toFixed(2)}${u}`,
      ]
    : ["Bajo", "Medio-bajo", "Medio", "Medio-alto", "Alto"];

  return (
    <div style={{
      display: "flex", gap: 10, alignItems: "center",
      background: "#0b1220", border: "1px solid #1f2a36",
      padding: "10px 12px", borderRadius: 14, color: "#fff", fontSize: 12
    }}>
      {COLORS.map((c, i) => (
        <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{ width: 12, height: 12, borderRadius: 4, background: c, display: "inline-block" }} />
          <span style={{ whiteSpace: "nowrap" }}>{labels[i]}</span>
        </div>
      ))}
      <div style={{ opacity: 0.7, marginLeft: 6 }}>(sin dato = gris)</div>
    </div>
  );
}
