import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useLocation } from "../context/LocationContext";
import LeafletMap from "../components/LeafletMap";
import { Building2, MapPin, Phone, Clock, ShieldCheck, Search, Navigation } from "lucide-react";

export default function BloodBanksPage() {
  const { coordinates, cityName, calculateDistance } = useLocation();
  const [searchQuery, setSearchQuery] = useState("");

  const bloodBanks = [
    {
      id: "bb-1",
      name: "Nashik Red Cross Blood Centre",
      city: "Nashik",
      area: "Old Agra Road, Near Collector Office",
      phone: "0253-2578901",
      operatingHours: "24 Hours / 7 Days",
      license: "SBTC/MH/NSK/042",
      unitsAvailable: 86,
      lat: 19.9975,
      lng: 73.7898,
      isVerified: true,
      hasComponents: true,
    },
    {
      id: "bb-2",
      name: "Civil District Hospital Blood Bank",
      city: "Nashik",
      area: "Civil Hospital Campus, Trimbak Naka",
      phone: "0253-2571234",
      operatingHours: "24 Hours / 7 Days",
      license: "GOV/MH/NSK/001",
      unitsAvailable: 112,
      lat: 20.005,
      lng: 73.765,
      isVerified: true,
      hasComponents: true,
    },
    {
      id: "bb-3",
      name: "Jeevan Jyoti Voluntary Blood Bank",
      city: "Nashik",
      area: "Thatte Nagar, College Road",
      phone: "0253-2345678",
      operatingHours: "8:00 AM - 10:00 PM",
      license: "SBTC/MH/NSK/089",
      unitsAvailable: 64,
      lat: 19.975,
      lng: 73.815,
      isVerified: true,
      hasComponents: true,
    },
    {
      id: "bb-4",
      name: "Manav Seva Charitable Blood Bank",
      city: "Nashik",
      area: "Panchavati Karanja",
      phone: "0253-2678123",
      operatingHours: "24 Hours / 7 Days",
      license: "SBTC/MH/NSK/104",
      unitsAvailable: 45,
      lat: 20.02,
      lng: 73.81,
      isVerified: true,
      hasComponents: false,
    },
    {
      id: "bb-5",
      name: "Mumbai Regional Transfusion Centre",
      city: "Mumbai",
      area: "Parel, Mumbai",
      phone: "022-24151234",
      operatingHours: "24 Hours / 7 Days",
      license: "SBTC/MH/MUM/012",
      unitsAvailable: 230,
      lat: 19.001,
      lng: 72.842,
      isVerified: true,
      hasComponents: true,
    },
  ];

  const filteredBanks = bloodBanks
    .map((b) => ({
      ...b,
      distance: calculateDistance(coordinates.lat, coordinates.lng, b.lat, b.lng),
    }))
    .filter((b) => {
      const q = searchQuery.toLowerCase();
      return (
        b.name.toLowerCase().includes(q) ||
        b.city.toLowerCase().includes(q) ||
        b.area.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => (a.distance || 0) - (b.distance || 0));

  const mapMarkers = filteredBanks.map((b) => ({
    lat: b.lat,
    lng: b.lng,
    name: b.name,
    type: "bloodbank",
    badge: "BB",
    popupContent: `
      <strong>${b.name}</strong><br/>
      ${b.area}, ${b.city}<br/>
      Available Stock: <strong>${b.unitsAvailable} Units</strong><br/>
      Hours: ${b.operatingHours}<br/>
      Phone: ${b.phone}
    `,
  }));

  return (
    <div className="section-padding">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Verified Centers</span>
          <h1 className="section-title">Certified Blood Banks Directory</h1>
          <p className="section-desc">
            Explore authorized government and charitable blood transfusion centers equipped with component separation facilities.
          </p>
        </div>

        {/* Search Bar */}
        <div className="card" style={{ padding: "1.25rem 1.75rem", marginBottom: "2rem" }}>
          <div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: "260px" }}>
              <input
                type="text"
                placeholder="Search blood bank by name, city, or locality..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="form-control"
              />
            </div>
            <div style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
              Found <strong>{filteredBanks.length}</strong> centers
            </div>
          </div>
        </div>

        {/* Layout: Map and List */}
        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 0.8fr", gap: "2rem" }} className="bank-layout">
          {/* Blood Banks List */}
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {filteredBanks.map((bank) => (
              <div key={bank.id} className="card card-hover" style={{ padding: "1.5rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                      <span className="badge badge-success" style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
                        <ShieldCheck size={14} /> License Verified
                      </span>
                      {bank.hasComponents && (
                        <span className="badge badge-info">Aphaeresis &amp; Components</span>
                      )}
                    </div>
                    <h3 style={{ fontSize: "1.2rem", color: "var(--secondary)", marginBottom: "6px" }}>
                      {bank.name}
                    </h3>
                    <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                      <MapPin size={14} color="var(--primary)" />
                      <span>{bank.area}, {bank.city}</span>
                      {bank.distance !== null && (
                        <strong style={{ color: "var(--primary)", marginLeft: "4px" }}>
                          • {bank.distance} km away
                        </strong>
                      )}
                    </div>
                    <div style={{ fontSize: "0.825rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "6px" }}>
                      <Clock size={14} />
                      <span>{bank.operatingHours}</span>
                    </div>
                  </div>

                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--primary)" }}>
                      {bank.unitsAvailable}
                    </div>
                    <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 600 }}>
                      Units in Stock
                    </div>
                  </div>
                </div>

                <div style={{
                  marginTop: "1.25rem",
                  paddingTop: "1rem",
                  borderTop: "1px solid var(--border-color)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "0.75rem"
                }}>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-light)" }}>
                    Lic: {bank.license}
                  </div>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <a href={`tel:${bank.phone}`} className="btn btn-outline btn-sm">
                      <Phone size={14} /> Call Hotline
                    </a>
                    <Link to={`/find-blood?city=${encodeURIComponent(bank.city)}`} className="btn btn-primary btn-sm">
                      View Stock
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Map */}
          <div>
            <div className="card" style={{ padding: "1rem", position: "sticky", top: "90px" }}>
              <h3 style={{ fontSize: "1.05rem", color: "var(--secondary)", marginBottom: "0.75rem" }}>
                Regional Blood Bank Locations
              </h3>
              <LeafletMap
                center={[coordinates.lat, coordinates.lng]}
                zoom={12}
                markers={mapMarkers}
                height="500px"
              />
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .bank-layout { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
