import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useLocation } from "../context/LocationContext";
import { BLOOD_GROUPS, isCompatible } from "../utils/bloodCompatibility";
import { Search, UserCheck, MapPin, Award, Shield, HeartHandshake, PhoneCall } from "lucide-react";

const DEFAULT_DONORS_LIST = [
  {
    id: "dn-1",
    name: "Rahul Sharma",
    bloodGroup: "O+",
    city: "Nashik",
    area: "College Road",
    isAvailable: true,
    donationCount: 6,
    lastDonationDate: "2024-05-10",
    lat: 19.998,
    lng: 73.785,
  },
  {
    id: "dn-2",
    name: "Snehal Kulkarni",
    bloodGroup: "A+",
    city: "Nashik",
    area: "Gangapur Road",
    isAvailable: true,
    donationCount: 4,
    lastDonationDate: "2024-04-18",
    lat: 20.009,
    lng: 73.768,
  },
  {
    id: "dn-3",
    name: "Vikram Patil",
    bloodGroup: "B+",
    city: "Nashik",
    area: "Panchavati",
    isAvailable: true,
    donationCount: 8,
    lastDonationDate: "2024-03-22",
    lat: 20.015,
    lng: 73.801,
  },
  {
    id: "dn-4",
    name: "Dr. Ananya Deshmukh",
    bloodGroup: "O-",
    city: "Nashik",
    area: "Indira Nagar",
    isAvailable: true,
    donationCount: 11,
    lastDonationDate: "2024-02-15",
    lat: 19.965,
    lng: 73.778,
  },
  {
    id: "dn-5",
    name: "Amit Jadhav",
    bloodGroup: "AB+",
    city: "Nashik",
    area: "CIDCO",
    isAvailable: false,
    donationCount: 3,
    lastDonationDate: "2024-08-01",
    lat: 19.945,
    lng: 73.754,
  },
  {
    id: "dn-6",
    name: "Priyanka Roy",
    bloodGroup: "B-",
    city: "Nashik",
    area: "Ashok Nagar",
    isAvailable: true,
    donationCount: 5,
    lastDonationDate: "2024-05-02",
    lat: 20.02,
    lng: 73.76,
  },
  {
    id: "dn-7",
    name: "Siddharth Joshi",
    bloodGroup: "A-",
    city: "Mumbai",
    area: "Andheri West",
    isAvailable: true,
    donationCount: 7,
    lastDonationDate: "2024-04-10",
    lat: 19.1136,
    lng: 72.8697,
  },
];

export default function FindDonorsPage() {
  const { coordinates, cityName, calculateDistance } = useLocation();
  const [selectedGroup, setSelectedGroup] = useState("All");
  const [cityQuery, setCityQuery] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(true);
  const [donorsList, setDonorsList] = useState(DEFAULT_DONORS_LIST);

  useEffect(() => {
    const fetchDonors = async () => {
      try {
        const res = await fetch("/api/donors");
        if (res.ok) {
          const json = await res.json();
          if (json.success && Array.isArray(json.donors) && json.donors.length > 0) {
            const mapped = json.donors.map((d) => ({
              id: d._id || d.id,
              name: d.name,
              bloodGroup: d.bloodGroup,
              city: d.city || "Nashik",
              area: d.area || "City Area",
              isAvailable: d.isAvailable !== false,
              donationCount: d.donationCount || 0,
              lastDonationDate: d.lastDonationDate || "2024-04-10",
              lat: d.location?.lat || 19.9975,
              lng: d.location?.lng || 73.7898,
            }));
            setDonorsList(mapped);
          }
        }
      } catch (e) {}
    };

    fetchDonors();
  }, []);

  const matchedDonors = useMemo(() => {
    return donorsList
      .map((donor) => {
        const distance = calculateDistance(
          coordinates.lat,
          coordinates.lng,
          donor.lat,
          donor.lng
        );
        return { ...donor, distance };
      })
      .filter((donor) => {
        if (onlyAvailable && !donor.isAvailable) return false;

        if (selectedGroup !== "All") {
          // Check if donor can give blood to selectedGroup
          if (donor.bloodGroup !== selectedGroup && !isCompatible(donor.bloodGroup, selectedGroup)) {
            return false;
          }
        }

        if (cityQuery.trim()) {
          const q = cityQuery.trim().toLowerCase();
          if (
            !donor.city.toLowerCase().includes(q) &&
            !donor.area.toLowerCase().includes(q)
          ) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => (a.distance || 0) - (b.distance || 0));
  }, [selectedGroup, cityQuery, onlyAvailable, coordinates, calculateDistance]);

  return (
    <div className="section-padding">
      <div className="container">
        <div className="section-header">
          <span className="section-subtitle">Voluntary Heroes</span>
          <h1 className="section-title">Find Compatible Blood Donors</h1>
          <p className="section-desc">
            Connect with registered voluntary donors in your locality ranked by biological compatibility and proximity.
          </p>
        </div>

        {/* Privacy Assurance Banner */}
        <div className="alert alert-info" style={{ marginBottom: "2rem" }}>
          <Shield size={20} style={{ flexShrink: 0 }} />
          <div>
            <strong>Donor Privacy Protection:</strong> Full personal contact information and exact addresses are kept confidential. When you submit a blood request, our automated dispatcher routes an alert to matching donors.
          </div>
        </div>

        {/* Filter Controls */}
        <div className="card" style={{ padding: "1.5rem", marginBottom: "2rem" }}>
          <div className="grid-3" style={{ alignItems: "flex-end" }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Recipient's Blood Group</label>
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="form-select"
              >
                <option value="All">All Donors</option>
                {BLOOD_GROUPS.map((bg) => (
                  <option key={bg} value={bg}>
                    Compatible for {bg} Recipient
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">City or Vicinity</label>
              <input
                type="text"
                placeholder="e.g. Nashik, College Road"
                value={cityQuery}
                onChange={(e) => setCityQuery(e.target.value)}
                className="form-control"
              />
            </div>

            <div style={{ display: "flex", alignItems: "center", height: "42px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer", fontWeight: 600, fontSize: "0.9rem" }}>
                <input
                  type="checkbox"
                  checked={onlyAvailable}
                  onChange={(e) => setOnlyAvailable(e.target.checked)}
                  style={{ width: "18px", height: "18px", accentColor: "var(--primary)" }}
                />
                <span>Only Show Available Donors</span>
              </label>
            </div>
          </div>
        </div>

        {/* Donors Card Grid */}
        <div className="grid-3">
          {matchedDonors.map((donor) => (
            <div key={donor.id} className="card card-hover">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{
                    width: "44px",
                    height: "44px",
                    borderRadius: "50%",
                    backgroundColor: "var(--bg-subtle)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    color: "var(--secondary)"
                  }}>
                    {donor.name[0]}
                  </div>
                  <div>
                    <h4 style={{ fontSize: "1.05rem", color: "var(--secondary)", marginBottom: "2px" }}>
                      {donor.name}
                    </h4>
                    <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", display: "flex", alignItems: "center", gap: "4px" }}>
                      <MapPin size={12} color="var(--primary)" />
                      <span>{donor.area}, {donor.city}</span>
                    </div>
                  </div>
                </div>

                <span className="blood-badge">{donor.bloodGroup}</span>
              </div>

              <div style={{
                backgroundColor: "var(--bg-subtle)",
                borderRadius: "var(--radius-sm)",
                padding: "10px 12px",
                fontSize: "0.825rem",
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "1.25rem"
              }}>
                <div>
                  <span style={{ color: "var(--text-muted)" }}>Total Donations:</span>{" "}
                  <strong>{donor.donationCount} times</strong>
                </div>
                <div>
                  <span style={{ color: "var(--text-muted)" }}>Distance:</span>{" "}
                  <strong style={{ color: "var(--primary)" }}>{donor.distance ? `${donor.distance} km` : "Nearby"}</strong>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className={`badge ${donor.isAvailable ? "badge-success" : "badge-neutral"}`}>
                  {donor.isAvailable ? "Available to Donate" : "Rest Period"}
                </span>

                <Link
                  to={`/request-blood?donorId=${donor.id}&group=${encodeURIComponent(donor.bloodGroup)}`}
                  className="btn btn-outline btn-sm"
                >
                  Send Request
                </Link>
              </div>
            </div>
          ))}
        </div>

        {matchedDonors.length === 0 && (
          <div className="card" style={{ textAlign: "center", padding: "3.5rem" }}>
            <HeartHandshake size={48} color="var(--text-light)" style={{ margin: "0 auto 1rem auto" }} />
            <h3>No Donors Matching Your Criteria</h3>
            <p style={{ color: "var(--text-muted)", marginTop: "0.5rem", marginBottom: "1.5rem" }}>
              Try loosening your filters or submit a general blood request to notify all nearby volunteers.
            </p>
            <Link to="/request-blood" className="btn btn-primary">
              Post Blood Request
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
