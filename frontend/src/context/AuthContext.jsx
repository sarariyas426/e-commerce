
import React, { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("brewHavenUser");
      const savedToken = localStorage.getItem("brewHavenToken");
      if (!savedUser || !savedToken) {
        localStorage.removeItem("brewHavenUser");
        localStorage.removeItem("brewHavenToken");
        return null;
      }
      return JSON.parse(savedUser);
    } catch (error) {
      console.error("Unable to restore customer session:", error);
      localStorage.removeItem("brewHavenUser");
      localStorage.removeItem("brewHavenToken");
      return null;
    }
  });

  const login = (userData, token) => {
    localStorage.setItem("brewHavenUser", JSON.stringify(userData));
    localStorage.setItem("brewHavenToken", token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("brewHavenUser");
    localStorage.removeItem("brewHavenToken");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
