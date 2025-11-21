import { BACKEND_URL } from "./config.js";
import AsyncStorage from '@react-native-async-storage/async-storage';

async function getAuthHeader() {
  try {
    const token = await AsyncStorage.getItem("access_token");
    return token ? { Authorization: `Bearer ${token}` } : {};
  } catch (e) {
    return {};
  }
}

async function request(path, options = {}) {
  if (!BACKEND_URL) {
    throw new Error("BACKEND_URL is not set in app.json");
  }

  const authHeader = await getAuthHeader();

  const response = await fetch(`${BACKEND_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
      ...authHeader,
    },
    ...options,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  return response.status === 204 ? null : response.json();
}

export const Api = {
  async login(email, password) {
    return request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
  },
  async verify() {
    return request("/api/auth/verify");
  },
  async updateProfile(payload) {
    return request("/api/auth/update-profile", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
  getSensorReadings() {
    return request("/api/readings");
  },
  getThresholds() {
    return request("/api/thresholds");
  },
  createThreshold(payload) {
    return request("/api/thresholds", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },
};
