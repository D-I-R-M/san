import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Custom HTML SVG icons to avoid broken asset URL issues in modern bundlers
const createCustomIcon = (color, label = "") => {
  return L.divIcon({
    className: "custom-leaflet-marker",
    html: `
      <div style="
        background-color: ${color};
        width: 32px;
        height: 32px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 3px 8px rgba(0,0,0,0.3);
        border: 2px solid #ffffff;
      ">
        <div style="
          transform: rotate(45deg);
          color: #ffffff;
          font-weight: 800;
          font-size: 11px;
          text-align: center;
        ">${label || "•"}</div>
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32],
  });
};

export default function LeafletMap({
  center = [19.9975, 73.7898],
  zoom = 12,
  markers = [],
  radius = null,
  height = "420px",
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Initialize map if not already done
    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center,
        zoom,
        scrollWheelZoom: false,
      });

      // Free OpenStreetMap standard tile layer
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      mapInstanceRef.current = map;
    } else {
      mapInstanceRef.current.setView(center, zoom);
    }

    const map = mapInstanceRef.current;

    // Clear existing dynamic layers (except tile layer)
    map.eachLayer((layer) => {
      if (!layer._url) {
        map.removeLayer(layer);
      }
    });

    // Draw search radius circle if specified
    if (radius && radius > 0) {
      L.circle(center, {
        color: "#C9182B",
        fillColor: "#C9182B",
        fillOpacity: 0.08,
        radius: radius * 1000, // convert km to meters
      }).addTo(map);
    }

    // Add user marker
    const userIcon = createCustomIcon("#2563EB", "YOU");
    L.marker(center, { icon: userIcon })
      .addTo(map)
      .bindPopup("<strong>Your Location</strong><br/>Central search anchor");

    // Add list markers (blood banks, hospitals, etc.)
    markers.forEach((m) => {
      if (!m.lat || !m.lng) return;
      const color = m.type === "hospital" ? "#059669" : m.type === "donor" ? "#7C3AED" : "#C9182B";
      const icon = createCustomIcon(color, m.badge || (m.type === "hospital" ? "H" : "BB"));

      const marker = L.marker([m.lat, m.lng], { icon }).addTo(map);
      if (m.popupContent) {
        marker.bindPopup(m.popupContent);
      }
    });

    return () => {
      // Keep map initialized or clean up on unmount
    };
  }, [center, zoom, markers, radius]);

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div
      ref={mapContainerRef}
      style={{
        width: "100%",
        height,
        borderRadius: "var(--radius-md)",
        border: "1px solid var(--border-color)",
        overflow: "hidden",
        zIndex: 1,
      }}
    />
  );
}
