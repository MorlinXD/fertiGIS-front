import { useState } from "react";

export default function SimuladorFertilizacion() {
  const [form, setForm] = useState({
    lote: "",
    cultivo: "Banano",
    objetivo: "Producción",
    n: "",
    p: "",
    k: "",
  });

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function simular() {
    alert(
      `Simulación (ejemplo académico)\n\n` +
      `Lote: ${form.lote}\n` +
      `Cultivo: ${form.cultivo}\n` +
      `Objetivo: ${form.objetivo}\n` +
      `N-P-K suelo: ${form.n}-${form.p}-${form.k}\n\n` +
      `👉 Aquí luego entra el modelo / reglas de fertilización`
    );
  }

  return (
    <div className="card">
      <h2>Simulador de fertilización</h2>

      <div className="row">
        <div>
          <label className="miniLabel">Lote</label>
          <input
            className="input"
            name="lote"
            value={form.lote}
            onChange={handleChange}
            placeholder="Ej: 01"
          />
        </div>

        <div>
          <label className="miniLabel">Cultivo</label>
          <select
            className="input"
            name="cultivo"
            value={form.cultivo}
            onChange={handleChange}
          >
            <option>Banano</option>
          </select>
        </div>

        <div>
          <label className="miniLabel">Objetivo</label>
          <select
            className="input"
            name="objetivo"
            value={form.objetivo}
            onChange={handleChange}
          >
            <option>Producción</option>
            <option>Mantenimiento</option>
            <option>Recuperación</option>
          </select>
        </div>
      </div>

      <h4 style={{ marginTop: 20 }}>Nutrientes del suelo</h4>

      <div className="row">
        <div>
          <label className="miniLabel">N (ppm)</label>
          <input className="input" name="n" value={form.n} onChange={handleChange} />
        </div>

        <div>
          <label className="miniLabel">P (ppm)</label>
          <input className="input" name="p" value={form.p} onChange={handleChange} />
        </div>

        <div>
          <label className="miniLabel">K (meq/100g)</label>
          <input className="input" name="k" value={form.k} onChange={handleChange} />
        </div>
      </div>

      <button onClick={simular} style={{ marginTop: 20 }}>
        Simular fertilización
      </button>

      <p style={{ marginTop: 12, fontSize: 13, opacity: 0.7 }}>
        * Este módulo se ampliará con reglas técnicas y modelos predictivos.
      </p>
    </div>
  );
}
