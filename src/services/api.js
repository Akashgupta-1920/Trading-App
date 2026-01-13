// ===============================
// Instruments API (WEB + MOBILE SAFE)
// ===============================

import axios from "axios";
import { Platform } from "react-native";

const BASE_URL = "https://backend-api-1-bhvz.onrender.com";

// ===============================
// MOBILE AXIOS INSTANCE
// ===============================

const instrumentsApiMobile = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

instrumentsApiMobile.interceptors.response.use(
  (response) => response.data,
  (error) => {
    console.error("📱 Instrument API error:", error?.response || error);
    return Promise.reject(error);
  }
);

// ===============================
// INSTRUMENTS API (PUBLIC)
// ===============================

export const instrumentsAPI = {
  search: async (query, eqOnly = 0) => {
    const params = `q=${encodeURIComponent(query)}&eq_only=${eqOnly}`;

    // 🌐 WEB (CORS PROXY)
if (Platform.OS === "web") {
  const res = await fetch(
    `${BASE_URL}/api/instruments/search?${params}`,
    {
      headers: {
        Accept: "application/json",
      },
    }
  );

  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return await res.json();
}


    // 📱 MOBILE (DIRECT FETCH — NOT AXIOS)
    const url = `${BASE_URL}/api/instruments/search?${params}`;

    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    return await res.json();
  },
};
