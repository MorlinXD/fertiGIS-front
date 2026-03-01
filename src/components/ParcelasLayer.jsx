import { GeoJSON } from "react-leaflet";

export default function ParcelasLayer({ geojson }) {
  if (!geojson) return null;

  return (
    <GeoJSON
      data={geojson}
      onEachFeature={(feature, layer) => {
        const p = feature.properties || {};
        layer.bindPopup(
          `<b>${p.nombre || "Sin nombre"}</b><br/>Lote: ${p.lote}<br/>Has: ${p.has ?? "N/A"}`
        );
      }}
    />
  );
}
