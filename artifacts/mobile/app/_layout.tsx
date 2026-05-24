import { useFonts } from "expo-font";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as Notifications from "expo-notifications";
import React, { useEffect } from "react";
import { LogBox, Platform } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { ErrorBoundary } from "@/components/ErrorBoundary";
import { DatabaseProvider } from "@/context/DatabaseContext";

LogBox.ignoreLogs([
  "expo-notifications: Android Push notifications",
  "expo-notifications: Push notifications",
  "No native ExpoNotifications module found",
]);

if (Platform.OS !== "web") {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen
        name="teacher/new"
        options={{ presentation: "modal", headerShown: false }}
      />
      <Stack.Screen
        name="teacher/[id]"
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="appointment/new"
        options={{ presentation: "modal", headerShown: false }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Cairo_400Regular: require("../assets/fonts/Cairo_400Regular.ttf"),
    Cairo_500Medium: require("../assets/fonts/Cairo_500Medium.ttf"),
    Cairo_600SemiBold: require("../assets/fonts/Cairo_600SemiBold.ttf"),
    Cairo_700Bold: require("../assets/fonts/Cairo_700Bold.ttf"),
    Inter_400Regular: require("../assets/fonts/Cairo_400Regular.ttf"),
    Inter_500Medium: require("../assets/fonts/Cairo_500Medium.ttf"),
    Inter_600SemiBold: require("../assets/fonts/Cairo_600SemiBold.ttf"),
    Inter_700Bold: require("../assets/fonts/Cairo_700Bold.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <SafeAreaProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <KeyboardProvider>
              <DatabaseProvider>
                <RootLayoutNav />
              </DatabaseProvider>
            </KeyboardProvider>
          </GestureHandlerRootView>
        </QueryClientProvider>
      </ErrorBoundary>
    </SafeAreaProvider>
  );
}
