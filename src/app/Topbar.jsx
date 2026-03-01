import { useState } from "react";

export default function Topbar() {
  const [anio, setAnio] = useState(2021);
  const [mes, setMes] = useState(1);

  return (
    <header className="topbar">
      <div className="topbarLeft">
        <div className="pageHint">Fertilización</div>
      </div>
      <div className="topbarRight">
        <label className="miniLabel">Año</label>
        <input className="miniInput" type="number" value={anio} onChange={(e) => setAnio(+e.target.value)} />
        <label className="miniLabel">Mes</label>
        <input className="miniInput" type="number" min="1" max="12" value={mes} onChange={(e) => setMes(+e.target.value)} />
      </div>
    </header>
  );
}
