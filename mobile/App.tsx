import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useFonts } from "expo-font";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { ConvexReactClient, useConvexAuth, useQuery } from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";
import {
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
  Outfit_700Bold,
} from "@expo-google-fonts/outfit";
import { Fraunces_600SemiBold, Fraunces_700Bold } from "@expo-google-fonts/fraunces";
import { CONVEX_URL, isConvexMode } from "./src/config";
import { api, type CurrentUser } from "./src/convexApi";
import { tokenStorage } from "./src/tokenStorage";
import { installCryptoPolyfill } from "./src/polyfills";
import { AppDataDemoProvider, AppDataLiveProvider } from "./src/app-data";
import RootNavigator from "./src/navigation";
import SignInScreen from "./src/screens/SignInScreen";
import { colors, fonts } from "./src/theme";

installCryptoPolyfill();

const convex = isConvexMode ? new ConvexReactClient(CONVEX_URL) : null;

export default function App() {
  const [loaded] = useFonts({
    Outfit_400Regular,
    Outfit_500Medium,
    Outfit_600SemiBold,
    Outfit_700Bold,
    Fraunces_600SemiBold,
    Fraunces_700Bold,
  });

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {!loaded ? (
        <Loading label="Preparing ClassLedger…" />
      ) : convex ? (
        <ConvexAuthProvider
          client={convex}
          api={{
            refreshSession: api.auth.refreshSession,
            signOut: api.auth.signOut,
            isAuthenticated: api.auth.isAuthenticated,
          }}
          storage={tokenStorage}
          storageNamespace="classledger"
        >
          <AuthGate />
        </ConvexAuthProvider>
      ) : (
        <AppDataDemoProvider>
          <RootNavigator />
        </AppDataDemoProvider>
      )}
    </SafeAreaProvider>
  );
}

function AuthGate() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const user = useQuery(api.authUsers.currentUser, isAuthenticated ? {} : "skip") as CurrentUser | null | undefined;

  if (isLoading || (isAuthenticated && user === undefined)) return <Loading label="Checking your secure session…" />;
  if (!isAuthenticated) return <SignInScreen />;
  if (!user || !user.isActive) {
    return (
      <View style={styles.notice}>
        <Ionicons name="alert-circle-outline" size={40} color={colors.clay} />
        <Text style={styles.noticeTitle}>Account access unavailable</Text>
        <Text style={styles.noticeBody}>
          Your school account is inactive or has not been provisioned. Contact the school administrator.
        </Text>
      </View>
    );
  }

  return (
    <AppDataLiveProvider user={user}>
      <RootNavigator />
    </AppDataLiveProvider>
  );
}

function Loading({ label }: { label: string }) {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={colors.indigo} />
      <Text style={styles.loadingText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10, backgroundColor: colors.sand },
  loadingText: { fontFamily: fonts.regular, fontSize: 13, color: colors.inkSoft },
  notice: { flex: 1, alignItems: "center", justifyContent: "center", gap: 10, padding: 28, backgroundColor: colors.sand },
  noticeTitle: { fontFamily: fonts.display, fontSize: 20, color: colors.ink, marginTop: 6 },
  noticeBody: { fontFamily: fonts.regular, fontSize: 13, color: colors.inkSoft, textAlign: "center", lineHeight: 19 },
});
