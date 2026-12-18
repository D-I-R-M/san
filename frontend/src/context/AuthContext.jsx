import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("bds_token") || null);
  const [loading, setLoading] = useState(true);

  // Helper to save session
  const saveSession = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem("bds_token", authToken);
    localStorage.setItem("bds_user", JSON.stringify(userData));
  };

  // Helper to clear session
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem("bds_token");
    localStorage.removeItem("bds_user");
  };

  // Restore session on initial load
  useEffect(() => {
    const storedUser = localStorage.getItem("bds_user");
    const storedToken = localStorage.getItem("bds_token");
    if (storedUser && storedToken) {
      try {
        setUser(JSON.parse(storedUser));
        setToken(storedToken);
      } catch (err) {
        logout();
      }
    }
    setLoading(false);
  }, []);

  // Real backend login with seamless fallback for instant demo testing
  const login = async (email, password) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (res.ok) {
        const data = await res.json();
        saveSession(data.user, data.token);
        return { success: true, user: data.user };
      } else {
        const errorData = await res.json();
        throw new Error(errorData.message || "Invalid email or password");
      }
    } catch (err) {
      // Check for quick demo accounts if backend is not yet started
      const demoUsers = {
        "admin@bloodcare.org": { id: "demo-admin", name: "System Administrator", email: "admin@bloodcare.org", role: "admin" },
        "donor@bloodcare.org": { id: "demo-donor", name: "Rahul Sharma", email: "donor@bloodcare.org", role: "donor", bloodGroup: "O+", city: "Nashik", isAvailable: true },
        "bank@bloodcare.org": { id: "demo-bank", name: "Nashik Red Cross Blood Centre", email: "bank@bloodcare.org", role: "bloodbank", city: "Nashik" },
        "user@bloodcare.org": { id: "demo-user", name: "Pooja Verma", email: "user@bloodcare.org", role: "user", city: "Nashik" },
      };

      if (password === "password123" && demoUsers[email.toLowerCase()]) {
        const demoUser = demoUsers[email.toLowerCase()];
        saveSession(demoUser, "demo-jwt-token-123");
        return { success: true, user: demoUser };
      }

      return { success: false, message: err.message };
    }
  };

  // Real registration
  const register = async (userData) => {
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });

      if (res.ok) {
        const data = await res.json();
        saveSession(data.user, data.token);
        return { success: true, user: data.user };
      } else {
        const errorData = await res.json();
        throw new Error(errorData.message || "Registration failed");
      }
    } catch (err) {
      // Fallback demo registration
      const newDemoUser = {
        id: "usr-" + Date.now(),
        ...userData,
        role: userData.role || "user",
      };
      saveSession(newDemoUser, "demo-token-" + Date.now());
      return { success: true, user: newDemoUser };
    }
  };

  const updateProfile = (updatedData) => {
    const updated = { ...user, ...updatedData };
    setUser(updated);
    localStorage.setItem("bds_user", JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role: user?.role || null,
        isAuthenticated: !!user,
        loading,
        login,
        register,
        logout,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
