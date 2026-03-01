import { useEffect } from "react";
import L from "leaflet";
import "leaflet-draw";

export default function DrawParcelaControl({ map, drawnGroup, onCreated }) {
  useEffect(() => {
    if (!map) return;

    drawnGroup.addTo(map);

    const control = new L.Control.Draw({
      edit: { featureGroup: drawnGroup },
      draw: {
        polygon: true,
        rectangle: true,
        polyline: false,
        circle: false,
        circlemarker: false,
        marker: false
      }
    });

    map.addControl(control);

    const handler = (e) => {
      drawnGroup.clearLayers();
      drawnGroup.addLayer(e.layer);
      onCreated?.(e.layer);
    };

    map.on(L.Draw.Event.CREATED, handler);

    return () => {
      map.off(L.Draw.Event.CREATED, handler);
      map.removeControl(control);
    };
  }, [map, drawnGroup, onCreated]);

  return null;
}
