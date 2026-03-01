import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const API = "http://127.0.0.1:8000";

export default function Suelos() {
  const navigate = useNavigate();

  const [rows, setRows] = useState([]);
  const [q, setQ] = useState("");
  const [onlyProblems, setOnlyProblems] = useState(false);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch(`${API}/suelos/resumen`)
      .then((r) => r.json())
      .then((j) => setRows(j.items || []))
      .catch(() => setRows([]));
  }, []);

  const filtered = useMemo(() => {
    let out = rows;

    if (q.trim()) {
      const s = q.trim().toLowerCase();
      out = out.filter(
        (r) =>
          String(r.lote).toLowerCase().includes(s) ||
          String(r.nombre || "").toLowerCase().includes(s)
      );
    }

    if (onlyProblems) {
      out = out.filter((r) => r.alertas_count > 0);
    }

    return out;
  }, [rows, q, onlyProblems]);

  return (
    <div className="card">
      <h2 style={{ marginTop: 0 }}>Suelos (Resumen por lote)</h2>

      {/* FILTROS */}
      <div className="row" style={{ alignItems: "end" }}>
        <div style={{ flex: "1 1 280px" }}>
          <label className="miniLabel">Buscar lote / nombre</label>
          <input
            className="input"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Ej: 1 o LOTE 01"
          />
        </div>

        <label style={{ display: "flex", gap: 8, alignItems: "center", opacity: 0.9 }}>
          <input
            type="checkbox"
            checked={onlyProblems}
            onChange={(e) => setOnlyProblems(e.target.checked)}
          />
          Solo con alertas
        </label>
      </div>

      <div style={{ height: 14 }} />

      {/* TABLA */}
      {rows.length === 0 ? (
        <p style={{ opacity: 0.8 }}>No hay datos disponibles.</p>
      ) : (
        <div style={{ overflow: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ textAlign: "left", opacity: 0.85 }}>
                <th style={th}>Lote</th>
                <th style={th}>Nombre</th>
                <th style={th}>Has</th>
                <th style={th}>pH</th>
                <th style={th}>MO %</th>
                <th style={th}>NH4</th>
                <th style={th}>P</th>
                <th style={th}>K</th>
                <th style={th}>Alertas</th>
              </tr>
            </thead>

            <tbody>
              {filtered.map((r) => (
                <tr
                  key={r.lote}
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelected(r)}
                >
                  <td style={td}>{r.lote}</td>
                  <td style={td}>{r.nombre}</td>
                  <td style={td}>{r.has}</td>
                  <td style={td}>{r.ph ?? "—"}</td>
                  <td style={td}>{r.mat_org_pct ?? "—"}</td>
                  <td style={td}>{r.n_suelo_ppm ?? "—"}</td>
                  <td style={td}>{r.p_suelo_ppm ?? "—"}</td>
                  <td style={td}>{r.k_suelo_meq_100g ?? "—"}</td>
                  <td style={td}>
                    {r.alertas_count > 0 ? `⚠️ ${r.alertas_count}` : "✅ 0"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* DRAWER LATERAL */}
      {selected && (
        <div
          style={backdrop}
          onClick={() => setSelected(null)}
        >
          <div
            style={drawer}
            onClick={(e) => e.stopPropagation()}
          >
            <button style={closeBtn} onClick={() => setSelected(null)}>✕</button>

            <h3>{selected.nombre}</h3>
            <p><b>Lote:</b> {selected.lote}</p>
            <p><b>Hectáreas:</b> {selected.has}</p>

            <hr />

            <h4>Textura del suelo (%)</h4>
            <ul>
              <li>Arena: {selected.arena ?? "—"}</li>
              <li>Limo: {selected.limo ?? "—"}</li>
              <li>Arcilla: {selected.arcilla ?? "—"}</li>
            </ul>

            <hr />

            <h4>Micronutrientes (ppm)</h4>
            <ul>
              <li>Zn: {selected.zn_suelo_ppm ?? "—"}</li>
              <li>Cu: {selected.cu_suelo_ppm ?? "—"}</li>
              <li>Fe: {selected.fe_suelo_ppm ?? "—"}</li>
              <li>Mn: {selected.mn_suelo_ppm ?? "—"}</li>
              <li>B: {selected.b_suelo_ppm ?? "—"}</li>
              <li>S: {selected.s_suelo_ppm ?? "—"}</li>
            </ul>

            <hr />

            <button
              style={simBtn}
              onClick={() => navigate(`/simulador?lote=${selected.lote}`)}
            >
              Ir al simulador
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ===== estilos inline simples ===== */

const th = { padding: "10px 8px", borderBottom: "1px solid #1f2a36" };
const td = { padding: "10px 8px", borderBottom: "1px solid #111a24" };

const backdrop = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.55)",
  display: "flex",
  justifyContent: "flex-end",
  zIndex: 9999,
};

const drawer = {
  width: 420,
  maxWidth: "95vw",
  height: "100%",
  background: "#0b1220",
  borderLeft: "1px solid #1f2a36",
  padding: 20,
  overflowY: "auto",
};

const closeBtn = {
  float: "right",
  background: "transparent",
  color: "#fff",
  border: "none",
  fontSize: 18,
  cursor: "pointer",
};

const simBtn = {
  width: "100%",
  padding: 12,
  background: "#1f6feb",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  cursor: "pointer",
};
