import "../../global.css";

import { useEffect, useState } from "react";
import { Stack } from "expo-router";
import { Platform } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AuthProvider } from "@/lib/auth";
import { ToastProvider } from "@/lib/toast";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AnimatedSplash } from "@/components/AnimatedSplash";
import { SolanaWalletRoot, SolanaWalletBridge } from "@/lib/solana-wallet";
import { useAppFonts } from "@/lib/fonts";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const fontsLoaded = useAppFonts();
  const [minElapsed, setMinElapsed] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setMinElapsed(true), 1800);
    return () => clearTimeout(timer);
  }, []);

  const ready = fontsLoaded && minElapsed;

  useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync();
    }
  }, [ready]);

  return (
    <ErrorBoundary>
    <SafeAreaProvider>
      <AuthProvider>
        <ToastProvider>
        {Platform.OS === "web" ? (
          <SolanaWalletRoot>
            <SolanaWalletBridge>
              <Stack screenOptions={{ headerShown: false, contentStyle: { flex: 1 } }} />
            </SolanaWalletBridge>
          </SolanaWalletRoot>
        ) : (
          <Stack screenOptions={{ headerShown: false, contentStyle: { flex: 1 } }} />
        )}
        {!ready && <AnimatedSplash />}
        </ToastProvider>
      </AuthProvider>
    </SafeAreaProvider>
    </ErrorBoundary>
  );
}
