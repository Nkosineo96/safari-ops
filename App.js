import './ui/native-shim';
import 'react-native-gesture-handler';
import React, { useState, useEffect } from 'react';
import { StyleSheet, Platform, View, useWindowDimensions } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { StatusBar } from 'react-native';

import { ThemeProvider, useTheme, guardScreen } from './ui/theme';
import { StoreProvider } from './store/Store';
import { supabase } from './supabase';

import LoadingScreen from './screens/LoadingScreen'; // <-- Import Loading Screen
import LoginScreen from './screens/LoginScreen';

import DashboardScreen from './screens/DashboardScreen';
import BookingsScreen from './screens/BookingsScreen';
import PaymentsScreen from './screens/PaymentsScreen';
import BookingDetailScreen from './screens/BookingDetailScreen';
import SyncScreen from './screens/SyncScreen';

const Tab = createBottomTabNavigator();
const RootStack = createStackNavigator();

const ICONS = {
  "Dashboard": ['ellipse-outline', 'ellipse'],
  "Bookings": ['ellipse-outline', 'ellipse'],
  "Payments": ['ellipse-outline', 'ellipse'],
};

function Tabs() {
  const t = useTheme();
  const labelStyle = StyleSheet.flatten(t.font.caption);
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.textMuted,
        tabBarLabelStyle: labelStyle,
        tabBarStyle: { backgroundColor: t.surface, borderTopColor: t.border, ...(Platform.OS === 'web' ? { height: 78, paddingBottom: 22 } : {}) },
        tabBarIcon: ({ focused, color, size }) => {
          const pair = ICONS[route.name] || ['ellipse-outline', 'ellipse'];
          return <Ionicons name={focused ? pair[1] : pair[0]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Dashboard" component={guardScreen(DashboardScreen, "Dashboard")} />
      <Tab.Screen name="Bookings" component={guardScreen(BookingsScreen, "Bookings")} />
      <Tab.Screen name="Payments" component={guardScreen(PaymentsScreen, "Payments")} />
    </Tab.Navigator>
  );
}

function Root() {
  const t = useTheme();
  return (
    <NavigationContainer
      theme={{
        ...DefaultTheme,
        dark: !!t.dark,
        colors: { ...DefaultTheme.colors, primary: t.accent, background: t.bg, card: t.surface, text: t.text, border: t.border, notification: t.accent },
      }}
    >
      <RootStack.Navigator initialRouteName="Main" screenOptions={{ cardStyle: { flex: 1 }, headerShown: false }}>
        <RootStack.Screen name="Main" component={guardScreen(Tabs, "Main")} options={{ headerShown: false }} />
        <RootStack.Screen name="Booking Detail" component={guardScreen(BookingDetailScreen, "Booking Detail")} />
        <RootStack.Screen name="Sync Queue" component={guardScreen(SyncScreen, "Sync Queue")} />
      </RootStack.Navigator>
    </NavigationContainer>
  );
}

const PHONE_W = 390;
function WebPhone({ children }) {
  const { width, height } = useWindowDimensions();
  if (Platform.OS !== 'web' || width >= PHONE_W) return children;
  const k = width / PHONE_W;
  return (
    <View style={{ width: PHONE_W, height: height / k, transform: [{ scale: k }], transformOrigin: 'top left' }}>
      {children}
    </View>
  );
}

export default function App() {
  const [session, setSession] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    // Check active sessions
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      
      // Keep the loading screen visible for at least 1.5 seconds for the animation
      setTimeout(() => {
        setInitializing(false);
      }, 1500);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider dark={false} bg="#F4EFE4" surface="#FBF7EE" text="#22271F" textMuted="#7C7663" accent="#2F6B3C" border="rgba(0,0,0,0.08)">
          <WebPhone>
            {initializing ? (
              // 1. SHOW LOADING SCREEN
              <LoadingScreen />
            ) : session && session.user ? (
              // 2. SHOW MAIN APP (If logged in)
              <StoreProvider>
                <Root />
              </StoreProvider>
            ) : (
              // 3. SHOW LOGIN (If not logged in)
              <LoginScreen />
            )}
          </WebPhone>
          <StatusBar barStyle="light-content" /> 
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}