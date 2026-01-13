// // src/services/notification.js
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import Constants from "expo-constants";
// import * as Device from "expo-device";
// import * as Notifications from "expo-notifications";
// import { Platform } from "react-native";
// import api from "./api";
// import { Platform } from "react-native";



// Notifications.setNotificationHandler({
//   handleNotification: async () => ({
//     shouldShowAlert: true,
//     shouldPlaySound: true,
//     shouldSetBadge: false,
//   }),
// });


// async function registerForPushNotifications() {
// if (Platform.OS === "web") {
//   console.log("Push notifications are not supported on web");
//   return null;
// }

// if (!Device.isDevice) {
//   console.log("Push notifications require a physical device");
//   return null;
// }


//   const { status: existingStatus } =
//     await Notifications.getPermissionsAsync();

//   let finalStatus = existingStatus;

//   if (existingStatus !== "granted") {
//     const { status } = await Notifications.requestPermissionsAsync();
//     finalStatus = status;
//   }

//   if (finalStatus !== "granted") {
//     throw new Error("Notification permission not granted");
//   }

//   // 🔑 EXPO PUSH TOKEN
//   const expoPushToken = (
//     await Notifications.getExpoPushTokenAsync({
//       projectId: Constants.expoConfig.extra.eas.projectId,
//     })
//   ).data;

//   // 🔑 ANDROID FCM TOKEN
//   let fcmToken = null;
//   if (Platform.OS === "android") {
//     const devicePushToken =
//       await Notifications.getDevicePushTokenAsync();
//     fcmToken = devicePushToken.data; // <-- THIS IS FCM TOKEN
//   }

//   return { expoPushToken, fcmToken };
// }

// const notificationService = {
//   async registerDeviceWithServer() {
//     try {
//       const { expoPushToken, fcmToken } =
//         await registerForPushNotifications();

//       await AsyncStorage.setItem(
//         "expo_push_token",
//         expoPushToken
//       );

//       if (fcmToken) {
//         await AsyncStorage.setItem("fcm_token", fcmToken);
//       }

//       // 🔥 SEND TO YOUR SERVER
//       await api.post("/notifications/register", {
//         expo_push_token: expoPushToken,
//         fcm_token: fcmToken,
//         platform: Platform.OS,
//         app_version: Constants.expoConfig.version,
//       });

//       return { success: true };
//     } catch (error) {
//       console.error("Push registration failed:", error);
//       return { success: false, error: error.message };
//     }
//   },

//   /* ===============================
//      Local Notifications
//   ================================ */
//   trading: {
//     async notifyPriceAlert({ symbol, price }) {
//       await Notifications.scheduleNotificationAsync({
//         content: {
//           title: "Price Alert 🚨",
//           body: `${symbol} reached ₹${price}`,
//           sound: true,
//         },
//         trigger: null,
//       });
//     },

//     async notifyOrderExecution(order) {
//       await Notifications.scheduleNotificationAsync({
//         content: {
//           title: `Order ${order.status}`,
//           body: `${order.side} ${order.symbol} @ ₹${order.price}`,
//         },
//         trigger: null,
//       });
//     },
//   },
// };

// export default notificationService;
