import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Screens
import AnalyticsScreen from '../screens/Analytics/AnalyticsScreen';
import BacktestingScreen from '../screens/Backtesting/BacktestingScreen';
import DashboardScreen from '../screens/Dashboard/DashboardScreen';
import LiveTradingScreen from '../screens/LiveTrading/LiveTradingScreen';
import StrategyBuilderScreen from '../screens/StrategyBuilder/StrategyBuilderScreen';
import TraderHistoryScreen from '../screens/TraderHistory/TraderHistoryScreen';

const Tab = createBottomTabNavigator();

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case 'Dashboard':
              iconName = 'dashboard';
              break;
            case 'Builder':
              iconName = 'build';
              break;
            case 'Backtest':
              iconName = 'analytics';
              break;
            case 'Live':
              iconName = 'play-arrow';
              break;
            case 'Analytics':
              iconName = 'show-chart';
              break;
            case 'TraderHistory':
              iconName = 'history';
              break;
            default:
              iconName = 'circle';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#00d4aa',
        tabBarInactiveTintColor: '#8a8a9e',
        tabBarStyle: {
          backgroundColor: '#1e293b',
          borderTopWidth: 0,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        headerShown: false,
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={DashboardScreen}
        options={{ title: 'Dashboard' }}
      />
      <Tab.Screen 
        name="Builder" 
        component={StrategyBuilderScreen}
        options={{ title: 'Strategy' }}
      />
      <Tab.Screen 
        name="Backtest" 
        component={BacktestingScreen}
        options={{ title: 'Backtest' }}
      />
      <Tab.Screen 
        name="Live" 
        component={LiveTradingScreen}
        options={{ title: 'Live' }}
      />
      <Tab.Screen 
        name="Analytics" 
        component={AnalyticsScreen}
        options={{ title: 'Analytics' }}
      />
      <Tab.Screen
        name="TraderHistory"
        component={TraderHistoryScreen}
        options={{ title: 'Trader History' }}
      />
    </Tab.Navigator>
  );
};

export default TabNavigator;