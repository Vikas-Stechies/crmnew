import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';

// Screens
import LoginScreen from '../screens/LoginScreen';
import AdminPanelScreen from '../screens/AdminPanelScreen';
import DashboardScreen from '../screens/DashboardScreen';
import BookingsScreen from '../screens/BookingsScreen';
import BookingFormScreen from '../screens/BookingFormScreen';
import TravelAgenciesScreen from '../screens/TravelAgenciesScreen';
import AgencyFormScreen from '../screens/AgencyFormScreen';
import MonthlyBookingsScreen from '../screens/MonthlyBookingsScreen';
import StatisticsScreen from '../screens/StatisticsScreen';
import UserManagementScreen from '../screens/UserManagementScreen';
import HotelManagementScreen from '../screens/HotelManagementScreen';
import CheckinCheckoutScreen from '../screens/CheckinCheckoutScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Bookings') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'Agencies') {
            iconName = focused ? 'business' : 'business-outline';
          } else if (route.name === 'Monthly') {
            iconName = focused ? 'grid' : 'grid-outline';
          } else if (route.name === 'Stats') {
            iconName = focused ? 'bar-chart' : 'bar-chart-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#4A90D9',
        tabBarInactiveTintColor: 'gray',
        headerShown: true,
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Bookings" component={BookingsScreen} />
      <Tab.Screen name="Agencies" component={TravelAgenciesScreen} />
      <Tab.Screen name="Monthly" component={MonthlyBookingsScreen} />
      <Tab.Screen name="Stats" component={StatisticsScreen} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return null;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <Stack.Screen name="Login" component={LoginScreen} />
      ) : user.role === 'admin' ? (
        <>
          <Stack.Screen name="AdminPanel" component={AdminPanelScreen} />
          <Stack.Screen name="HotelManagement" component={HotelManagementScreen} />
          <Stack.Screen name="UserManagement" component={UserManagementScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen 
            name="BookingForm" 
            component={BookingFormScreen}
            options={{ headerShown: true, title: 'Booking Form' }}
          />
          <Stack.Screen 
            name="AgencyForm" 
            component={AgencyFormScreen}
            options={{ headerShown: true, title: 'Travel Agency' }}
          />
          <Stack.Screen 
            name="CheckinCheckout" 
            component={CheckinCheckoutScreen}
            options={{ headerShown: true, title: 'Check-in / Check-out' }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
