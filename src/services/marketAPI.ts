import axios from "axios";

const BASE_URL = "https://backend-api-1-bhvz.onrender.com";

export const marketAPI = {
  subscribe: async (token: number) => {
    const res = await axios.post(
      `${BASE_URL}/api/market/subscribe/${token}`
    );
    return res.data;
  },

  unsubscribe: async (token: number) => {
    const res = await axios.post(
      `${BASE_URL}/api/market/unsubscribe/${token}`
    );
    return res.data;
  },
};
