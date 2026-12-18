import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

const LocationContext = createContext(null);

// Default coordinates (Nashik, Maharashtra - central medical hub example)
const DEFAULT_COORDS = { lat: 19.9975, lng: 73.7898 };
const DEFAULT_CITY = "Nashik";

// Haversine formula to calculate distance between two coordinates in kilometers
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371; // Radius of the Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const d = R * c;
  return Math.round(d * 10) / 10; // 1 decimal place
};

export const LocationProvider = ({ children }) => {
  const [coordinates, setCoordinates] = useState(DEFAULT_COORDS);
  const [cityName, setCityName] = useState(DEFAULT_CITY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasPermission, setHasPermission] = useState(false);

  // Reverse geocode using OpenStreetMap Nominatim (free, no API key required)
  const fetchCityFromCoords = async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`,
        { headers: { "User-Agent": "BloodDonationSystemCollegeApp/1.0" } }
      );
      if (response.ok) {
        const data = await response.json();
        const city =
          data.address?.city ||
          data.address?.town ||
          data.address?.county ||
          data.address?.state_district ||
          DEFAULT_CITY;
        setCityName(city);
      }
    } catch {
      // Fallback silently
    }
  };

  const detectLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setCoordinates(coords);
        setHasPermission(true);
        setLoading(false);
        fetchCityFromCoords(coords.lat, coords.lng);
      },
      (err) => {
        console.warn("Geolocation permission error or timeout:", err.message);
        setError("Location permission denied or unavailable. Using default location.");
        setLoading(false);
        // Keep fallback coordinates
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  }, []);

  useEffect(() => {
    // Attempt detection on load
    detectLocation();
  }, [detectLocation]);

  return (
    <LocationContext.Provider
      value={{
        coordinates,
        cityName,
        setCityName,
        loading,
        error,
        hasPermission,
        detectLocation,
        calculateDistance,
      }}
    >
      {children}
    </LocationContext.Provider>
  );
};

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) {
    throw new Error("useLocation must be used within a LocationProvider");
  }
  return context;
};
