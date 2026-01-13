import { Platform } from "react-native";

type Callback<T = any> = (data: T) => void;

const WS_BASE =
  Platform.OS === "web"
    ? "wss://backend-api-1-bhvz.onrender.com" // ✅ PRODUCTION / WEB
    : "ws://localhost:8000";                 // ✅ MOBILE / LOCAL

class MarketSocket {
  private marketWS: WebSocket | null = null;
  private candleWS: WebSocket | null = null;
  private mtfWS: WebSocket | null = null;

  // ===============================
  // 🔴 LIVE MARKET DATA
  // ===============================
  connectMarket(token: number, onData: Callback) {
    this.marketWS = new WebSocket(
      `${WS_BASE}/ws/market/${token}`
    );

    this.marketWS.onopen = () => {
      console.log("✅ Market WS connected");
    };

    this.marketWS.onmessage = (e) => {
      onData(JSON.parse(e.data));
    };

    this.marketWS.onerror = (e) => {
      console.error("❌ Market WS error", e);
    };
  }

  disconnectMarket() {
    this.marketWS?.close();
    this.marketWS = null;
  }

  // ===============================
  // 🕯 1m CANDLES
  // ===============================
  connectCandles(token: number, onData: Callback) {
    this.candleWS = new WebSocket(
      `${WS_BASE}/ws/candles/${token}`
    );

    this.candleWS.onmessage = (e) => {
      onData(JSON.parse(e.data));
    };
  }

  disconnectCandles() {
    this.candleWS?.close();
    this.candleWS = null;
  }

  // ===============================
  // 📊 MTF CANDLES
  // ===============================
  connectMTF(token: number, timeframe: string, onData: Callback) {
    this.mtfWS = new WebSocket(
      `${WS_BASE}/ws/mtf/${token}?tf=${timeframe}`
    );

    this.mtfWS.onmessage = (e) => {
      onData(JSON.parse(e.data));
    };
  }

  disconnectMTF() {
    this.mtfWS?.close();
    this.mtfWS = null;
  }

  // ===============================
  // 🔥 DISCONNECT ALL
  // ===============================
  disconnectAll() {
    this.disconnectMarket();
    this.disconnectCandles();
    this.disconnectMTF();
    console.log("🛑 All WebSockets disconnected");
  }
}

export const marketSocket = new MarketSocket();
