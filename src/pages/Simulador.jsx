import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

const API = "http://127.0.0.1:8000";

const n = (v) => {
  if (v === null || v === undefined || v === "" || Number.isNaN(Number(v))) return null;
  return Number(v);
};

const fmt = (v, d = 2) => (v === null || v === undefined ? "—" : Number(v).toFixed(d));

function badge(text, kind = "info") {
  const base = {
    display: "inline-block",
    padding: "6px 10px",
    borderRadius: 999,
    fontSize: 12,
    border: "1px solid #1f2a36",
    background: "#0a1424",
    opacity: 0.95,
  };
  const map = {
    ok: { borderColor: "rgba(34,197,94,.35)", background: "rgba(34,197,94,.12)" },
    warn: { borderColor: "rgba(245,158,11,.35)", background: "rgba(245,158,11,.12)" },
    danger: { borderColor: "rgba(239,68,68,.35)", background: "rgba(239,68,68,.12)" },
    info: {},
  };
  return <span style={{ ...base, ...(map[kind] || {}) }}>{text}</span>;
}

export default function Simulador() {
  const [params] = useSearchParams();
  const loteParam = params.get("lote");

  const [loading, setLoading] = useState(true);
  const [all, setAll] = useState([]);
  const [row, setRow] = useState(null);

  // Entradas del simulador
  const [objetivo, setObjetivo] = useState(2500); // lbs/ha/mes (editable)
  const [areaHa, setAreaHa] = useState(null);

  // ✅ Precios (editable)
  const [precioUrea, setPrecioUrea] = useState(38); // $ por saco 50kg
  const [precioMAP, setPrecioMAP] = useState(69.6);   // $ por saco 50kg
  const [precioKCL, setPrecioKCL] = useState(25.5);   // $ por saco 50kg

  // Carga dataset (1 llamada) y selecciona lote
  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`${API}/suelos/resumen`);
        const data = await res.json();
        const items = data.items || [];
        setAll(items);

        if (loteParam) {
          const found = items.find((x) => String(x.lote) === String(loteParam));
          setRow(found || null);
          setAreaHa(found?.has ?? null);
        }
      } catch (e) {
        setAll([]);
        setRow(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [loteParam]);

  // Cambiar lote desde selector
  const onPickLote = (l) => {
    const found = all.find((x) => String(x.lote) === String(l));
    setRow(found || null);
    setAreaHa(found?.has ?? null);
  };

  const resultado = useMemo(() => {
    if (!row) return null;

    const ph = n(row.ph);
    const mo = n(row.mat_org_pct);
    const arena = n(row.arena);
    const limo = n(row.limo);
    const arcilla = n(row.arcilla);

    const nh4 = n(row.n_suelo_ppm);
    const p = n(row.p_suelo_ppm);
    const k = n(row.k_suelo_meq_100g);

    const ha = n(areaHa);

    const alerts = [];
    if (ph !== null && (ph < 5.5 || ph > 7.2)) alerts.push("pH fuera de rango (5.5–7.2)");
    if (mo !== null && mo < 2.0) alerts.push("Materia orgánica baja (<2.0%)");
    if (arena !== null && arena > 60) alerts.push("Textura liviana (arena >60%)");
    if (p !== null && p < 10) alerts.push("P bajo (<10 ppm) — revisar fósforo");
    if (k !== null && k < 0.4) alerts.push("K bajo (<0.4) — revisar potasio");

    // Escalado simple por objetivo (base = 2500 lbs/ha/mes)
    const base = 2500;
    const factor = n(objetivo) ? n(objetivo) / base : 1;

    // Recomendación base mensual (nutrientes)
    const N_kg_ha = 25 * factor;
    const P2O5_kg_ha = 8 * factor;
    const K2O_kg_ha = 35 * factor;

    // Fertilizantes “comunes”
    const urea_kg_ha = N_kg_ha / 0.46;  // Urea 46% N
    const map_kg_ha  = P2O5_kg_ha / 0.52; // MAP 11-52-0
    const kcl_kg_ha  = K2O_kg_ha / 0.60;  // KCl 0-0-60

    // Totales por lote
    const urea_lote = ha ? urea_kg_ha * ha : null;
    const map_lote  = ha ? map_kg_ha * ha : null;
    const kcl_lote  = ha ? kcl_kg_ha * ha : null;

    // Frecuencia + número de aplicaciones
    let frecuencia = "Semanal";
    let appsMes = 4;
    if (arena !== null && arena > 60) {
      frecuencia = "2 veces por semana (fraccionado)";
      appsMes = 8;
    }
    if (arcilla !== null && arcilla > 35) {
      frecuencia = "Semanal (vigilar drenaje)";
      appsMes = 4;
    }

    // Dosis por aplicación (kg/ha)
    const urea_x_app = urea_kg_ha / appsMes;
    const map_x_app  = map_kg_ha  / appsMes;
    const kcl_x_app  = kcl_kg_ha  / appsMes;

    // Costos (saco 50kg)
    const sacoKg = 50;
    const pu = n(precioUrea) ?? 0;
    const pm = n(precioMAP) ?? 0;
    const pk = n(precioKCL) ?? 0;

    const costoUrea_ha = (urea_kg_ha / sacoKg) * pu;
    const costoMAP_ha  = (map_kg_ha  / sacoKg) * pm;
    const costoKCL_ha  = (kcl_kg_ha  / sacoKg) * pk;

    const costoTotal_ha = costoUrea_ha + costoMAP_ha + costoKCL_ha;
    const costoTotal_lote = ha ? costoTotal_ha * ha : null;

    // costo por aplicación por ha
    const costoUrea_app_ha = costoUrea_ha / appsMes;
    const costoMAP_app_ha  = costoMAP_ha / appsMes;
    const costoKCL_app_ha  = costoKCL_ha / appsMes;
    const costoTotal_app_ha = costoTotal_ha / appsMes;

    return {
      ph, mo, arena, limo, arcilla, nh4, p, k,
      ha,
      alerts,
      factor,

      N_kg_ha, P2O5_kg_ha, K2O_kg_ha,
      urea_kg_ha, map_kg_ha, kcl_kg_ha,
      urea_lote, map_lote, kcl_lote,

      frecuencia,
      appsMes,
      urea_x_app, map_x_app, kcl_x_app,

      costoUrea_ha, costoMAP_ha, costoKCL_ha,
      costoTotal_ha, costoTotal_lote,

      costoUrea_app_ha, costoMAP_app_ha, costoKCL_app_ha,
      costoTotal_app_ha,
    };
  }, [row, objetivo, areaHa, precioUrea, precioMAP, precioKCL]);

  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
        <div>
          <h2 style={{ margin: 0 }}>Simulador de fertilización</h2>
          <div style={{ opacity: 0.7, marginTop: 6, fontSize: 13 }}>
            Selecciona un lote → carga su suelo → genera recomendación base, plan y costos.
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          {badge(" ", "info")}
          {resultado?.alerts?.length
            ? badge(`⚠ ${resultado.alerts.length} alertas`, "warn")
            : badge("✓ Sin alertas", "ok")}
        </div>
      </div>

      <div style={{ height: 14 }} />

      {/* Selección */}
      <div className="row" style={{ alignItems: "end" }}>
        <div style={{ flex: "1 1 280px" }}>
          <label className="miniLabel">Lote</label>
          <select className="input" value={row?.lote || ""} onChange={(e) => onPickLote(e.target.value)}>
            <option value="" disabled>
              {loading ? "Cargando..." : "Selecciona un lote"}
            </option>
            {all.map((x) => (
              <option key={x.lote} value={x.lote}>
                {x.lote} — {x.nombre}
              </option>
            ))}
          </select>
        </div>

        <div style={{ flex: "1 1 220px" }}>
          <label className="miniLabel">Objetivo (lbs/ha/mes)</label>
          <input className="input" type="number" value={objetivo} onChange={(e) => setObjetivo(e.target.value)} min={0} />
        </div>

        <div style={{ flex: "1 1 220px" }}>
          <label className="miniLabel">Área (ha)</label>
          <input
            className="input"
            type="number"
            value={areaHa ?? ""}
            onChange={(e) => setAreaHa(e.target.value)}
            placeholder="Auto desde parcela"
            min={0}
          />
        </div>
      </div>

      {/* ✅ Precios */}
      <div style={{ height: 12 }} />
      <div className="panel">
        <div className="panelTitle">Precios (por saco 50 kg)</div>
        <div className="row" style={{ alignItems: "end" }}>
          <div style={{ flex: "1 1 220px" }}>
            <label className="miniLabel">Urea ($)</label>
            <input className="input" type="number" value={precioUrea} onChange={(e) => setPrecioUrea(e.target.value)} min={0} />
          </div>
          <div style={{ flex: "1 1 220px" }}>
            <label className="miniLabel">MAP ($)</label>
            <input className="input" type="number" value={precioMAP} onChange={(e) => setPrecioMAP(e.target.value)} min={0} />
          </div>
          <div style={{ flex: "1 1 220px" }}>
            <label className="miniLabel">KCl ($)</label>
            <input className="input" type="number" value={precioKCL} onChange={(e) => setPrecioKCL(e.target.value)} min={0} />
          </div>
        </div>
      </div>

      <div style={{ height: 16 }} />

      {/* Contenido */}
      {!row ? (
        <div style={{ opacity: 0.85 }}>
          {loading ? "Cargando datos..." : "Selecciona un lote para simular."}
        </div>
      ) : (
        <>
          <div className="row" style={{ gap: 14, alignItems: "stretch" }}>
            <div className="panel" style={{ flex: "1 1 320px" }}>
              <div className="panelTitle">Suelo (resumen)</div>
              <div className="grid2">
                <KV k="pH" v={fmt(resultado?.ph, 2)} />
                <KV k="MO (%)" v={fmt(resultado?.mo, 2)} />
                <KV k="NH4" v={fmt(resultado?.nh4, 0)} />
                <KV k="P (ppm)" v={fmt(resultado?.p, 0)} />
                <KV k="K" v={fmt(resultado?.k, 2)} />
                <KV k="Frecuencia sugerida" v={resultado?.frecuencia || "—"} />
              </div>

              <div style={{ marginTop: 12 }}>
                <div className="panelTitle">Textura</div>
                <Bar label="Arena" value={resultado?.arena} />
                <Bar label="Limo" value={resultado?.limo} />
                <Bar label="Arcilla" value={resultado?.arcilla} />
              </div>
            </div>

            <div className="panel" style={{ flex: "1 1 320px" }}>
              <div className="panelTitle">Alertas</div>
              {resultado?.alerts?.length ? (
                <ul style={{ margin: 0, paddingLeft: 18, opacity: 0.9 }}>
                  {resultado.alerts.map((a, i) => (
                    <li key={i} style={{ marginBottom: 6 }}>{a}</li>
                  ))}
                </ul>
              ) : (
                <div style={{ opacity: 0.85 }}>Sin alertas relevantes para las reglas actuales.</div>
              )}

              <div style={{ height: 14 }} />
              <div className="panelTitle">Objetivo</div>
              <div style={{ opacity: 0.9 }}>
                Objetivo: <b>{fmt(objetivo, 0)}</b> lbs/ha/mes • Factor: <b>{fmt(resultado?.factor, 2)}</b>
              </div>
            </div>
          </div>

          <div style={{ height: 14 }} />

          {/* Recomendación base */}
          <div className="panel">
            <div className="panelTitle">Recomendación base (mensual)</div>
            <div style={{ opacity: 0.8, fontSize: 13, marginBottom: 10 }}>
              {/*Base inicial (no receta final). Luego afinamos con rangos de suficiencia y calendario real.*/}
            </div>

            <div className="grid3">
              <Card title="Nutrientes (kg/ha/mes)">
                <div className="grid2">
                  <KV k="N" v={fmt(resultado?.N_kg_ha, 1)} />
                  <KV k="P2O5" v={fmt(resultado?.P2O5_kg_ha, 1)} />
                  <KV k="K2O" v={fmt(resultado?.K2O_kg_ha, 1)} />
                </div>
              </Card>

              <Card title="Fertilizantes (kg/ha/mes)">
                <div className="grid2">
                  <KV k="Urea (46% N)" v={fmt(resultado?.urea_kg_ha, 1)} />
                  <KV k="MAP (11-52-0)" v={fmt(resultado?.map_kg_ha, 1)} />
                  <KV k="KCl (0-0-60)" v={fmt(resultado?.kcl_kg_ha, 1)} />
                </div>
              </Card>

              <Card title="Total por lote (kg/mes)">
                <div style={{ opacity: 0.8, fontSize: 13, marginBottom: 8 }}>
                  (depende de las hectáreas)
                </div>
                <div className="grid2">
                  <KV k="Urea" v={resultado?.urea_lote == null ? "—" : fmt(resultado?.urea_lote, 1)} />
                  <KV k="MAP" v={resultado?.map_lote == null ? "—" : fmt(resultado?.map_lote, 1)} />
                  <KV k="KCl" v={resultado?.kcl_lote == null ? "—" : fmt(resultado?.kcl_lote, 1)} />
                </div>
              </Card>
            </div>
          </div>

          <div style={{ height: 14 }} />

          {/* ✅ Plan + Costos */}
          <div className="panel">
            <div className="panelTitle">Plan de aplicación + costos</div>
            <div style={{ opacity: 0.85, marginBottom: 10 }}>
              Aplicaciones/mes: <b>{resultado?.appsMes}</b> • {resultado?.frecuencia}
            </div>

            <div className="grid3">
              <Card title="Por aplicación (kg/ha)">
                <div className="grid2">
                  <KV k="Urea" v={fmt(resultado?.urea_x_app, 2)} />
                  <KV k="MAP" v={fmt(resultado?.map_x_app, 2)} />
                  <KV k="KCl" v={fmt(resultado?.kcl_x_app, 2)} />
                  <KV k="Total por app ($/ha)" v={fmt(resultado?.costoTotal_app_ha, 2)} />
                </div>
              </Card>

              <Card title="Costo mensual ($/ha)">
                <div className="grid2">
                  <KV k="Urea" v={fmt(resultado?.costoUrea_ha, 2)} />
                  <KV k="MAP" v={fmt(resultado?.costoMAP_ha, 2)} />
                  <KV k="KCl" v={fmt(resultado?.costoKCL_ha, 2)} />
                  <KV k="TOTAL" v={fmt(resultado?.costoTotal_ha, 2)} />
                </div>
              </Card>

              <Card title="Costo total lote ($/mes)">
                <div style={{ opacity: 0.8, fontSize: 13, marginBottom: 8 }}>
                  (con {resultado?.ha ?? "—"} ha)
                </div>
                <div style={{ fontSize: 24, fontWeight: 800 }}>
                  {resultado?.costoTotal_lote == null ? "—" : `$${fmt(resultado?.costoTotal_lote, 2)}`}
                </div>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- mini componentes UI ---------- */
function KV({ k, v }) {
  return (
    <div className="kv">
      <div className="kvK">{k}</div>
      <div className="kvV">{v}</div>
    </div>
  );
}

function Bar({ label, value }) {
  const v = value == null ? null : Number(value);
  const pct = v == null ? 0 : Math.max(0, Math.min(100, v));
  return (
    <div className="barItem">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
        <div style={{ opacity: 0.85 }}>{label}</div>
        <div style={{ opacity: 0.75 }}>{v == null ? "—" : `${v}%`}</div>
      </div>
      <div className="barTrack">
        <div className="barFill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Card({ title, children }) {
  return (
    <div className="cardMini">
      <div style={{ fontWeight: 700, opacity: 0.9, marginBottom: 10 }}>{title}</div>
      {children}
    </div>
  );
}
