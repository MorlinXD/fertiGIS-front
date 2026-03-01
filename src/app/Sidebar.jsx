import { NavLink } from "react-router-dom";

const Item = ({ to, children }) => (
  <NavLink to={to} className={({ isActive }) => (isActive ? "navItem active" : "navItem")}>
    {children}
  </NavLink>
);

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="logo">🌱</div>
        <div>
          <div className="brandTitle">FertiGIS</div>
          <div className="brandSub">Banano · Fertilización</div>
        </div>
      </div>

      <div className="navSection">
        <div className="navTitle">General</div>
        <Item to="/">Dashboard</Item>
      </div>

      <div className="navSection">
        <div className="navTitle">Mapa (SIG)</div>
        {/*<Item to="/mapa/lotes">Mapa de lotes</Item>*/}
        {/*<Item to="/mapa/editor">Editor de parcelas</Item>*/}
        <Item to="/editor-parcelas">Editor Lotes</Item>

      </div>

      <div className="navSection">
        <div className="navTitle">Datos</div>
        <Item to="/mapa-suelos">Mapa de suelos</Item>
        <Item to="/datos/parcelas">Parcelas</Item>
        <Item to="/datos/produccion">Producción</Item>
        <Item to="/datos/suelos">Suelos</Item>
      </div>

      <div className="navSection">
        <div className="navTitle">Fertilización</div>
        {/*<Item to="/fertilizacion/simular">Simulador</Item>*/}
        <Item to="/simulador-modelo">Simulador RF</Item>
      </div>

      <div className="navSection">
        <div className="navTitle">Analítica</div>
        <Item to="/modelos">Modelos</Item>
        <Item to="/reportes">Reportes</Item>
      </div>
    </aside>
  );
}
