import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useLocation } from "../context/LocationContext";
import LeafletMap from "../components/LeafletMap";
import { Hospital, MapPin, Phone, AlertCircle, ShieldPlus, HeartPulse } from "lucide-react";

export default function HospitalsPage() {
  const { coordinates, calculateDistance } = useLocation();
  const [filterCity, setFilterCity] = useState("");

  const hospitals = [
    {
      id: "hosp-1",
      name: "Civil Hospital & Trauma Care",
      type: "Government Tertiary Care",
      city: "Nashik",
      area: "Trimbak Naka, Nashik",
      emergencyPhone: "0253-2571234",
      beds: "500+ Beds (24/7 ICU)",
      lat: 20.005,
      lng: 73.765,
      hasBloodStorage: true,
    },
    {
      id: "hosp-2",
      name: "Apollo Hospitals Nashik",
      type: "Multi-Specialty Private Hospital",
      city: "Nashik",
      area: "Trimbak Road, Nashik",
      emergencyPhone: "0253-2303030",
      beds: "200+ Beds (Cardiac & Trauma)",
      lat: 19.985,
      lng: 73.775,
      hasBloodStorage: true,
    },
    {
      id: "hosp-3",
      name: "Wockhardt Super Specialty Hospital",
      type: "Super Specialty Hospital",
      city: "Nashik",
      area: "Wani House, Mumbai Naka",
      emergencyPhone: "0253-6624444",
      beds: "150+ Beds (Neuro & Critical Care)",
      lat: 19.988,
      lng: 73.791,
      hasBloodStorage: true,
    },
    {
      id: "hosp-4",
      name: "Sahyadri Super Specialty Hospital",
      type: "Multi-Specialty Healthcare",
      city: "Nashik",
      area: "Wadala Naka, Nashik",
      emergencyPhone: "0253-6691666",
      beds: "120+ Beds (Trauma Wing)",
      lat: 19.98,
      lng: 73.805,
      hasBloodStorage: true,
    },
  ];

  const list = hospitals
    .map((h) => ({
      ...h,
      distance: calculateDistance(coordinates.lat, coordinates.lng, h.lat, h.lng),
    }))
    .filter((h) => {
      if (!filterCity) return true;
      return (
        h.name.toLowerCase().includes(filterCity.toLowerCase()) ||
        h.area.toLowerCase().includes(filterCity.toLowerCase())
      );
    })
    .sort((a, b) => (a.distance || 0) - (b.distance || 0));

  const mapMarkers = list.map((h) => ({
    lat: h.lat,
    lng: h.lng,
    name: h.name,
    type: "hospital",
    badge: "H",
    popupContent: `
      <strong>${h.name}</strong><br/>
      ${h.type}<br/>
      Emergency: ${h.emergencyPhone}<br/>
      Distance: ${h.distance ? h.distance + " km" : "Nearby"}
    `,
  }));

  return (
    <div className="section-padding">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Emergency Healthcare</span>
          <h1 className="section-title">Connected Trauma Centers &amp; Hospitals</h1>
          <p className="section-desc">
            Partner hospitals and medical centers equipped with 24/7 emergency casualty wings and blood storage facilities.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }} className="hosp-grid">
          <div>
            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              {list.map((h) => (
                <div key={h.id} className="card card-hover" style={{ padding: "1.5rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                      <span className="badge badge-info" style={{ marginBottom: "6px" }}>{h.type}</span>
                      <h3 style={{ fontSize: "1.15rem", color: "var(--secondary)", marginBottom: "4px" }}>
                        {h.name}
                      </h3>
                      <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px", marginBottom: "6px" }}>
                        <MapPin size={14} color="var(--primary)" />
                        <span>{h.area}</span>
                        {h.distance !== null && (
                          <strong style={{ color: "var(--primary)", marginLeft: "4px" }}>
                            • {h.distance} km
                          </strong>
                        )}
                      </div>
                      <div style={{ fontSize: "0.825rem", color: "var(--secondary)", fontWeight: 600 }}>
                        {h.beds}
                      </div>
                    </div>

                    <a href={`tel:${h.emergencyPhone}`} className="btn btn-emergency btn-sm">
                      <Phone size={14} /> Emergency OT
                    </a>
                  </div>

                  <div style={{ marginTop: "1rem", paddingTop: "0.75rem", borderTop: "1px solid var(--border-color)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: "0.8rem", color: "var(--success)", fontWeight: 700, display: "flex", alignItems: "center", gap: "4px" }}>
                      <ShieldPlus size={14} /> In-house Blood Storage Approved
                    </span>
                    <Link to={`/request-blood?bank=${encodeURIComponent(h.name)}`} className="btn btn-outline btn-sm">
                      Request Here
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="card" style={{ padding: "1rem", position: "sticky", top: "90px" }}>
              <h3 style={{ fontSize: "1.05rem", color: "var(--secondary)", marginBottom: "0.75rem" }}>
                Hospitals &amp; Trauma Care Map
              </h3>
              <LeafletMap
                center={[coordinates.lat, coordinates.lng]}
                zoom={12}
                markers={mapMarkers}
                height="480px"
              />
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .hosp-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
