import { createNativeStackNavigator } from "@react-navigation/native-stack";
import React from "react";
import TabNavigator from "./TabNavigator";

// Screens
import BrokersScreen from "../screens/Brokers/BrokersScreen";
import AddFundsScreen from "../screens/Funds/AddFundsScreen";
import PaymentsHistoryScreen from "../screens/Funds/PaymentsHistoryScreen";
import WithdrawScreen from "../screens/Funds/WithdrawScreen";
import SubscriptionsScreen from "../screens/Subscriptions/SubscriptionsScreen";
import SupportScreen from "../screens/Support/SupportScreen";

const Stack = createNativeStackNavigator();

const MainStackNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Bottom Tabs */}
      <Stack.Screen name="MainTabs" component={TabNavigator} />

      {/* Secondary Pages */}
      <Stack.Screen name="Brokers" component={BrokersScreen} />
      <Stack.Screen name="AddFunds" component={AddFundsScreen} />
      <Stack.Screen name="PaymentsHistory" component={PaymentsHistoryScreen} />
      <Stack.Screen name="Withdraw" component={WithdrawScreen} />
      <Stack.Screen name="Subscriptions" component={SubscriptionsScreen} />
      <Stack.Screen name="Support" component={SupportScreen} />
    </Stack.Navigator>
  );
};

export default MainStackNavigator;
