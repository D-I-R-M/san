import React, { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useLocation } from "../context/LocationContext";
import { BLOOD_GROUPS, isCompatible } from "../utils/bloodCompatibility";
import LeafletMap from "../components/LeafletMap";
import { Search, MapPin, Filter, Navigation, Phone, Droplet, Clock } from "lucide-react";

const DEFAULT_INVENTORY_STOCK = [
  {
    id: "stk-1",
    bankName: "Nashik Red Cross Blood Centre",
    city: "Nashik",
    area: "Trimbak Road",
    phone: "0253-2578901",
    bloodGroup: "O+",
    units: 24,
    lat: 19.9975,
    lng: 73.7898,
    status: "Available",
    verified: true,
  },
  {
    id: "stk-2",
    bankName: "Nashik Red Cross Blood Centre",
    city: "Nashik",
    area: "Trimbak Road",
    phone: "0253-2578901",
    bloodGroup: "A+",
    units: 18,
    lat: 19.9975,
    lng: 73.7898,
    status: "Available",
    verified: true,
  },
  {
    id: "stk-3",
    bankName: "Civil District Hospital Blood Bank",
    city: "Nashik",
    area: "Civil Hospital Compound",
    phone: "0253-2571234",
    bloodGroup: "B+",
    units: 32,
    lat: 20.005,
    lng: 73.765,
    status: "Available",
    verified: true,
  },
  {
    id: "stk-4",
    bankName: "Civil District Hospital Blood Bank",
    city: "Nashik",
    area: "Civil Hospital Compound",
    phone: "0253-2571234",
    bloodGroup: "O-",
    units: 4,
    lat: 20.005,
    lng: 73.765,
    status: "Critical",
    verified: true,
  },
  {
    id: "stk-5",
    bankName: "Jeevan Jyoti Voluntary Blood Bank",
    city: "Nashik",
    area: "College Road",
    phone: "0253-2345678",
    bloodGroup: "AB+",
    units: 15,
    lat: 19.975,
    lng: 73.815,
    status: "Available",
    verified: true,
  },
  {
    id: "stk-6",
    bankName: "Manav Seva Transfusion Center",
    city: "Nashik",
    area: "Panchavati",
    phone: "0253-2678123",
    bloodGroup: "A-",
    units: 7,
    lat: 20.02,
    lng: 73.81,
    status: "Low Stock",
    verified: true,
  },
  {
    id: "stk-7",
    bankName: "Mumbai Central Regional Blood Bank",
    city: "Mumbai",
    area: "Dadar East",
    phone: "022-24156789",
    bloodGroup: "O+",
    units: 55,
    lat: 19.0178,
    lng: 72.8478,
    status: "Available",
    verified: true,
  },
  {
    id: "stk-8",
    bankName: "Pune Red Cross Blood Centre",
    city: "Pune",
    area: "Camp",
    phone: "020-26123456",
    bloodGroup: "B-",
    units: 5,
    lat: 18.5204,
    lng: 73.8567,
    status: "Critical",
    verified: true,
  },
];

export default function FindBloodPage() {
  const { coordinates, cityName, detectLocation, calculateDistance, loading: locating } = useLocation();
  const [searchParams] = useSearchParams();

  const initialGroup = searchParams.get("group") || "All";
  const initialCity = searchParams.get("city") || "";

  const [selectedGroup, setSelectedGroup] = useState(initialGroup);
  const [cityFilter, setCityFilter] = useState(initialCity);
  const [radiusKm, setRadiusKm] = useState(50);
  const [urgencyFilter, setUrgencyFilter] = useState("all");
  const [inventoryStock, setInventoryStock] = useState(DEFAULT_INVENTORY_STOCK);

  useEffect(() => {
    const fetchStock = async () => {
      try {
        const res = await fetch("/api/inventory");
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.inventory) && json.inventory.length > 0) {
            const mapped = json.inventory.map((item, idx) => {
              const avail = item.availableUnits || 0;
              const status = avail < 5 ? "Critical" : avail < 10 ? "Low Stock" : "Available";
              const bankName = item.bloodBankId?.name || "Nashik Red Cross Blood Centre";
              const city = item.bloodBankId?.city || "Nashik";
              const phone = item.bloodBankId?.phone || "0253-2578901";
              return {
                id: item._id || "stk-" + idx,
                bankName,
                city,
                area: "Central Area",
                phone,
                bloodGroup: item.bloodGroup,
                units: avail,
                lat: 19.9975 + (idx % 3) * 0.01,
                lng: 73.7898 + (idx % 2) * 0.01,
                status,
                verified: true,
              };
            });
            setInventoryStock(mapped);
          }
        }
      } catch (e) {}
    };

    fetchStock();
  }, []);

  // Filtered & distance ranked results
  const filteredResults = useMemo(() => {
    return inventoryStock
      .map((item) => {
        const distance = calculateDistance(
          coordinates.lat,
          coordinates.lng,
          item.lat,
          item.lng
        );
        return { ...item, distance };
      })
      .filter((item) => {
        // Blood group filter
        if (selectedGroup !== "All") {
          if (item.bloodGroup !== selectedGroup && !isCompatible(item.bloodGroup, selectedGroup)) {
            return false;
          }
        }
        // City search filter
        if (cityFilter.trim()) {
          const cityQuery = cityFilter.trim().toLowerCase();
          if (
            !item.city.toLowerCase().includes(cityQuery) &&
            !item.area.toLowerCase().includes(cityQuery)
          ) {
            return false;
          }
        }
        // Distance radius filter
        if (item.distance !== null && item.distance > radiusKm) {
          return false;
        }
        return true;
      })
      .sort((a, b) => (a.distance || 0) - (b.distance || 0));
  }, [selectedGroup, cityFilter, radiusKm, coordinates, calculateDistance]);

  const mapMarkers = filteredResults.map((item) => ({
    lat: item.lat,
    lng: item.lng,
    name: item.bankName,
    type: "bloodbank",
    badge: item.bloodGroup,
    popupContent: `
      <strong>${item.bankName}</strong><br/>
      Blood Group: <strong style="color:#C9182B">${item.bloodGroup}</strong> (${item.units} units)<br/>
      Location: ${item.area}, ${item.city}<br/>
      Distance: ${item.distance ? item.distance + " km" : "Approx"}<br/>
      Phone: ${item.phone}
    `,
  }));

  return (
    <div className="section-padding">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Real-Time Search</span>
          <h1 className="section-title">Find Available Blood Units</h1>
          <p className="section-desc">
            Search certified blood stock by compatibility, distance radius, and hospital location.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="card" style={{ padding: "1.75rem", marginBottom: "2rem" }}>
          <div className="grid-4" style={{ alignItems: "flex-end" }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Blood Group Needed</label>
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="form-select"
              >
                <option value="All">All Blood Groups</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg} (Show Exact & Compatible)
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">City or Area</label>
              <input
                type="text"
                placeholder="e.g. Nashik, College Road"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                className="form-control"
              />
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.4rem" }}>
                <label className="form-label" style={{ marginBottom: 0 }}>Search Radius</label>
                <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--primary)" }}>{radiusKm} km</span>
              </div>
              <input
                type="range"
                min="5"
                max="100"
                step="5"
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                style={{ width: "100%", accentColor: "var(--primary)" }}
              />
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                onClick={detectLocation}
                disabled={locating}
                className="btn btn-outline"
                style={{ width: "100%" }}
              >
                <Navigation size={16} />
                <span>{locating ? "Locating..." : "Use My GPS"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Layout: Map and Results Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }} className="search-layout">
          {/* Left Column: Interactive Map */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1.15rem", color: "var(--secondary)" }}>Stock Distribution Map</h3>
              <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                Showing within {radiusKm} km of your position
              </span>
            </div>
            <LeafletMap
              center={[coordinates.lat, coordinates.lng]}
              zoom={12}
              markers={mapMarkers}
              radius={radiusKm}
              height="550px"
            />
          </div>

          {/* Right Column: Results List */}
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
              <h3 style={{ fontSize: "1.15rem", color: "var(--secondary)" }}>
                Available Results ({filteredResults.length})
              </h3>
              <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                Sorted by nearest distance
              </span>
            </div>

            {filteredResults.length === 0 ? (
              <div className="card" style={{ textAlign: "center", padding: "3rem 1.5rem" }}>
                <Droplet size={40} color="var(--text-light)" style={{ margin: "0 auto 1rem auto" }} />
                <h4 style={{ marginBottom: "0.5rem" }}>No Available Units Found</h4>
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: "1.5rem" }}>
                  No blood banks match your current filters. Try expanding your search radius or request voluntary donors.
                </p>
                <Link to="/request-blood" className="btn btn-primary">
                  Submit Blood Request Form
                </Link>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem", maxHeight: "550px", overflowY: "auto", paddingRight: "4px" }}>
                {filteredResults.map((item) => (
                  <div key={item.id} className="card card-hover" style={{ padding: "1.25rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                          <span className="blood-badge">{item.bloodGroup}</span>
                          <span
                            className={`badge ${
                              item.status === "Critical"
                                ? "badge-danger"
                                : item.status === "Low Stock"
                                ? "badge-warning"
                                : "badge-success"
                            }`}
                          >
                            {item.status} ({item.units} Units)
                          </span>
                        </div>
                        <h4 style={{ fontSize: "1.05rem", color: "var(--secondary)", marginBottom: "4px" }}>
                          {item.bankName}
                        </h4>
                        <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                          <MapPin size={14} color="var(--primary)" />
                          <span>{item.area}, {item.city}</span>
                          {item.distance !== null && (
                            <strong style={{ color: "var(--primary)", marginLeft: "8px" }}>
                              • {item.distance} km away
                            </strong>
                          )}
                        </div>
                      </div>

                      <div style={{ display: "flex", flexDirection: "column", gap: "6px", alignItems: "flex-end" }}>
                        <Link
                          to={`/request-blood?group=${encodeURIComponent(item.bloodGroup)}&bank=${encodeURIComponent(item.bankName)}`}
                          className="btn btn-primary btn-sm"
                        >
                          Request Units
                        </Link>
                        <a
                          href={`tel:${item.phone}`}
                          style={{ fontSize: "0.8rem", color: "var(--text-muted)", display: "inline-flex", alignItems: "center", gap: "4px" }}
                        >
                          <Phone size={12} /> {item.phone}
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .search-layout { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}
