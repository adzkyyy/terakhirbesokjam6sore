import React, { createContext, useContext, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Api } from "./api.js";

const AuthContext = createContext({
  isLoggedIn: false,
  user: null,
  login: async () => {},
  logout: async () => {},
});

export function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const token = await AsyncStorage.getItem("access_token");
        if (token) {
          // verify token by calling backend /api/auth/verify to fetch user
          try {
            const resp = await Api.verify();
            setUser(resp.user ?? null);
            setIsLoggedIn(true);
          } catch (err) {
            // token invalid or expired; clear it
            await AsyncStorage.removeItem("access_token");
            setIsLoggedIn(false);
            setUser(null);
          }
        }
      } catch (e) {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function login(email, password) {
    const resp = await Api.login(email, password);
    const token = resp?.access_token;
    if (!token) throw new Error(resp?.error || "Login failed");
    await AsyncStorage.setItem("access_token", token);
    setIsLoggedIn(true);
    // if login returned user info, set it; otherwise verify
    if (resp.user) setUser(resp.user);
    else {
      try {
        const v = await Api.verify();
        setUser(v.user ?? null);
      } catch (e) {
        setUser(null);
      }
    }
    return resp;
  }

  async function logout() {
    await AsyncStorage.removeItem("access_token");
    setIsLoggedIn(false);
    setUser(null);
  }

  async function refreshUser() {
    try {
      const resp = await Api.verify();
      setUser(resp.user ?? null);
      setIsLoggedIn(!!resp.user);
      return resp.user ?? null;
    } catch (e) {
      setUser(null);
      setIsLoggedIn(false);
      return null;
    }
  }

  return (
    <AuthContext.Provider value={{ isLoggedIn, user, login, logout, refreshUser, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
