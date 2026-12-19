import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { tabs, type TabKey } from "./tabs";
import { colors, fonts, radius, shadow } from "./theme";
import { useAppData } from "./app-data";
import OverviewScreen from "./screens/OverviewScreen";
import StudentsScreen from "./screens/StudentsScreen";
import ScoreEntryScreen from "./screens/ScoreEntryScreen";
import BroadsheetScreen from "./screens/BroadsheetScreen";
import ReportCardsScreen from "./screens/ReportCardsScreen";
import MoreScreen from "./screens/MoreScreen";

const roleLabels: Record<string, string> = {
  admin: "Admin",
  subject_teacher: "Subject",
  form_teacher: "Form",
  parent: "Parent",
};

export default function RootNavigator() {
  const [tab, setTab] = useState<TabKey>("overview");
  const insets = useSafeAreaInsets();
  const { user, schoolName } = useAppData();
  const roleLabel = roleLabels[user?.role ?? "admin"] ?? "Admin";

  return (
    <View style={styles.root}>
      <LinearGradient colors={[colors.indigoSoft, colors.indigo]} start={{ x: 0.1, y: 0 }} end={{ x: 0.9, y: 1 }} style={[styles.appBar, { paddingTop: insets.top + 12 }]}>
        <View style={styles.brand}>
          <View style={styles.brandMark}>
            <Ionicons name="school-outline" size={18} color={colors.indigo} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.brandName}>ClassLedger</Text>
            <Text style={styles.brandSub} numberOfLines={1}>{schoolName}</Text>
          </View>
        </View>
        <View style={styles.appBarRight}>
          <View style={styles.rolePill}>
            <Text style={styles.roleText}>{roleLabel}</Text>
          </View>
          <View style={styles.bell}>
            <Ionicons name="notifications-outline" size={18} color={colors.surface} />
            <View style={styles.bellDot} />
          </View>
        </View>
      </LinearGradient>

      <View style={styles.body}>
        {tab === "overview" && <OverviewScreen onNavigate={setTab} />}
        {tab === "students" && <StudentsScreen />}
        {tab === "scores" && <ScoreEntryScreen />}
        {tab === "broadsheet" && <BroadsheetScreen />}
        {tab === "reports" && <ReportCardsScreen />}
        {tab === "more" && <MoreScreen />}
      </View>

      <View style={[styles.tabBar, { paddingBottom: insets.bottom + 8 }]}>
        {tabs.map((t) => {
          const active = t.key === tab;
          return (
            <Pressable key={t.key} onPress={() => setTab(t.key)} style={styles.tabItem}>
              <View style={[styles.tabIcon, active && styles.tabIconActive]}>
                <Ionicons name={t.icon} size={20} color={active ? colors.surface : colors.inkSoft} />
              </View>
              <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.sand },
  appBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, paddingBottom: 16, borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  brandMark: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.surface, alignItems: "center", justifyContent: "center" },
  brandName: { fontFamily: fonts.display, fontSize: 18, color: colors.surface },
  brandSub: { fontFamily: fonts.regular, fontSize: 11, color: "#cfc9e6" },
  appBarRight: { flexDirection: "row", alignItems: "center", gap: 10 },
  rolePill: { backgroundColor: colors.clay, paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill },
  roleText: { fontFamily: fonts.semibold, fontSize: 11, color: colors.surface },
  bell: { width: 34, height: 34, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.14)", alignItems: "center", justifyContent: "center" },
  bellDot: { position: "absolute", top: 8, right: 9, width: 7, height: 7, borderRadius: 4, backgroundColor: colors.gold },
  body: { flex: 1 },
  tabBar: { flexDirection: "row", backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 8, paddingHorizontal: 6, ...shadow.card },
  tabItem: { flex: 1, alignItems: "center", gap: 3 },
  tabIcon: { width: 40, height: 30, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  tabIconActive: { backgroundColor: colors.indigo },
  tabLabel: { fontFamily: fonts.medium, fontSize: 10, color: colors.inkSoft },
  tabLabelActive: { fontFamily: fonts.semibold, color: colors.indigo },
});
