import axios from "axios";
import { Platform } from "react-native";

const BASE_URL = "https://backend-api-1-bhvz.onrender.com";

export const walletAPI = {
  // ===============================
  // 💰 WALLET BALANCE
  // ===============================
  getBalance: async (email: string) => {
if (Platform.OS === "web") {
  const res = await fetch(
    `${BASE_URL}/api/wallet/balance/${encodeURIComponent(email)}`,
    {
      headers: {
        Accept: "application/json",
      },
    }
  );

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  return res.json();
}


    // 📱 MOBILE
    const res = await axios.get(
      `${BASE_URL}/api/wallet/balance/${encodeURIComponent(email)}`
    );
    return res.data;
  },

  // ===============================
  // 📜 WALLET TRANSACTIONS (HISTORY)
  // ===============================
  getTransactions: async (email: string) => {
 if (Platform.OS === "web") {
  const res = await fetch(
    `${BASE_URL}/api/wallet/transactions/${encodeURIComponent(email)}`,
    {
      headers: {
        Accept: "application/json",
      },
    }
  );

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  return res.json();
}


    // 📱 MOBILE
    const res = await axios.get(
      `${BASE_URL}/api/wallet/transactions/${encodeURIComponent(email)}`
    );
    return res.data; // array
  },
};
