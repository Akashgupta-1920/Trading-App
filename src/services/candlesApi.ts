import axios from "axios";
import { Platform } from "react-native";

const BASE_URL = "https://backend-api-1-bhvz.onrender.com";

export const candlesAPI = {
  getHistorical: async ({
    token,
    interval = "minute",
    days = 1,
  }: {
    token: string;
    interval?: string;
    days?: number;
  }) => {
    // 🌐 WEB (CORS-safe)
    if (Platform.OS === "web") {
      const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(
        `${BASE_URL}/api/candles/historical?token=${token}&interval=${interval}&days=${days}`
      )}`;

      const res = await fetch(proxyUrl);
      if (!res.ok) throw new Error("Failed to fetch candles");
      return res.json();
    }

    // 📱 MOBILE
    const res = await axios.get(`${BASE_URL}/api/candles/historical`, {
      params: { token, interval, days },
    });

    return res.data;
  },
};
