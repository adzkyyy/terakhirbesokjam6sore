import React, { useRef, useEffect } from "react";
import { Image, TouchableOpacity, View } from "react-native";
import { NavigationContainer, DefaultTheme, useNavigation } from "@react-navigation/native";
import { GestureHandlerRootView, PanGestureHandler, State } from "react-native-gesture-handler";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import Ionicons from "@expo/vector-icons/Ionicons";
import { enableScreens } from "react-native-screens";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { MonitoringScreen } from "./src/screens/MonitoringScreen.js";
import { ControlScreen } from "./src/screens/ControlScreen.js";
import { LoginScreen } from "./src/screens/LoginScreen.js";
import { ProfileScreen } from "./src/screens/ProfileScreen.js";
import { SplashScreen } from "./src/screens/SplashScreen.js";
import { AuthProvider, useAuth } from "./src/services/auth.js";
import { assertConfig } from "./src/services/config.js";

const Tab = createBottomTabNavigator();

enableScreens(true);

export default function App() {
  useEffect(() => {
    assertConfig();
  }, []);

  const theme = {
    ...DefaultTheme,
    colors: {
      ...DefaultTheme.colors,
      background: "#f8f9fb",
    },
  };

  const navigationRef = useRef(null);

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <NavigationContainer ref={navigationRef} theme={theme}>
            <AuthAwareTabs navigationRef={navigationRef} />
          </NavigationContainer>
        </GestureHandlerRootView>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function AuthAwareTabs({ navigationRef }) {
  const { isLoggedIn, user, loading } = useAuth();

  function HeaderProfileButton() {
    const { user: currentUser } = useAuth();
    const navigation = useNavigation();
    if (!currentUser) return null;

    const avatarUrl = currentUser?.user_metadata?.avatar_url ?? null;

    if (avatarUrl) {
      return (
        <TouchableOpacity onPress={() => navigation.navigate("Profile") }>
          <Image source={{ uri: avatarUrl }} style={{ width: 16, height: 16, borderRadius: 8, marginRight: 6 }} />
        </TouchableOpacity>
      );
    }

    return (
      <Ionicons
        name="person-circle"
        size={16}
        color="#1f2937"
        style={{ marginRight: 6 }}
        onPress={() => navigation.navigate("Profile")}
      />
    );
  }

  const tabOrder = ["Monitoring", "Control", "Profile"];

  function handlePanStateChange({ nativeEvent }) {
    if (!navigationRef || !navigationRef.current) return;
    if (nativeEvent.state !== State.END) return;
    const dx = nativeEvent.translationX;
    if (Math.abs(dx) < 40) return;

    const current = navigationRef.current.getCurrentRoute?.();
    const currentName = current?.name;
    if (!currentName) return;

    const idx = tabOrder.indexOf(currentName);
    if (idx === -1) return;

    if (dx < 0 && idx < tabOrder.length - 1) {
      navigationRef.current.navigate(tabOrder[idx + 1]);
    } else if (dx > 0 && idx > 0) {
      navigationRef.current.navigate(tabOrder[idx - 1]);
    }
  }

  // When not logged-in (guest) we render the Navigator with styles that center
  // the single Monitoring tab in the tab bar. When logged in, use the normal layout.
  // while auth is verifying stored token, show splash
  if (loading) return <SplashScreen />;

  if (!isLoggedIn) {
    return (
      <PanGestureHandler onHandlerStateChange={handlePanStateChange} activeOffsetX={[-10, 10]}>
        <View style={{ flex: 1 }}>
          <Tab.Navigator
          screenOptions={({ route, navigation }) => ({
            headerShown: true,
            headerTitle: "",
            headerTransparent: true,
            headerTitleAlign: "center",
            headerTintColor: "#1f2937",
            headerStyle: { height: 32, shadowOpacity: 0, elevation: 0 },
            headerTitleStyle: { fontWeight: "600", fontSize: 10 },
            tabBarStyle: { display: "none" },
          })}
        >
          <Tab.Screen name="Monitoring" component={MonitoringScreen} />
          <Tab.Screen
            name="Login"
            component={LoginScreen}
            options={{ tabBarButton: () => null, headerShown: true }}
          />
          </Tab.Navigator>
        </View>
      </PanGestureHandler>
    );
  }

  return (
    <PanGestureHandler onHandlerStateChange={handlePanStateChange} activeOffsetX={[-10, 10]}>
      <View style={{ flex: 1 }}>
        <Tab.Navigator
        screenOptions={({ route }) => ({
          headerShown: true,
          headerTitle: "",
          headerTransparent: true,
          headerTitleAlign: "center",
          headerTintColor: "#1f2937",
          headerStyle: { height: 32, shadowOpacity: 0, elevation: 0 },
          headerTitleStyle: { fontWeight: "600", fontSize: 10 },
          tabBarActiveTintColor: "#2563eb",
          tabBarInactiveTintColor: "#94a3b8",
          tabBarIcon: ({ color, size }) => {
            const icons = {
              Monitoring: "analytics",
              Control: "options",
              Profile: "person-circle",
              Login: "log-in",
            };
            const iconName = icons[route.name] || "ellipse";
            return <Ionicons name={iconName} size={size} color={color} />;
          },
          headerRight: ({ tintColor, canGoBack, pressOpacity }) => {
            return <HeaderProfileButton />;
          },
        })}
      >
        <Tab.Screen name="Monitoring" component={MonitoringScreen} />
        <Tab.Screen name="Control" component={ControlScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
      </View>
    </PanGestureHandler>
  );
}
