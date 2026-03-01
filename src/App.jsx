import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./app/Layout.jsx";

import Dashboard from "./pages/Dashboard.jsx";
//import MapaLotes from "./pages/MapaLotes.jsx";
import EditorParcelas from "./pages/EditorParcelas.jsx";
import ParcelasTabla from "./pages/ParcelasTabla.jsx";
import ProduccionMensual from "./pages/ProduccionMensual.jsx";
import Suelos from "./pages/Suelos.jsx";
import SimuladorFertilizacion from "./pages/SimuladorFertilizacion.jsx";
import Modelos from "./pages/Modelos.jsx";
import Reportes from "./pages/Reportes.jsx";
import Simulador from "./pages/Simulador.jsx";
import EditorParcelasDraw from "./pages/EditorParcelasDraw.jsx";
import MapaSuelos from "./pages/MapaSuelos.jsx";
import SimuladorModelo from "./pages/SimuladorModelo.jsx";




export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />

        {/*<Route path="/mapa/lotes" element={<MapaLotes />} />*/}
        <Route path="/mapa/editor" element={<EditorParcelas />} />

        <Route path="/datos/parcelas" element={<ParcelasTabla />} />
        <Route path="/datos/produccion" element={<ProduccionMensual />} />
        <Route path="/datos/suelos" element={<Suelos />} />

        <Route path="/fertilizacion/simular" element={<SimuladorFertilizacion />} />
        <Route path="/modelos" element={<Modelos />} />
        <Route path="/reportes" element={<Reportes />} />
        <Route path="/simulador" element={<Simulador />} />
        <Route path="/editor-parcelas" element={<EditorParcelasDraw />} />
        <Route path="/mapa-suelos" element={<MapaSuelos />} />
        <Route path="/simulador-modelo" element={<SimuladorModelo />} />




        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
