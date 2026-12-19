import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps, ReactNode } from "react";
import { useAuthActions } from "@convex-dev/auth/react";
import { Avatar, Card, Pill } from "../ui";
import { colors, fonts, radius, shadow } from "../theme";
import { useAppData } from "../app-data";
import SchoolSetupScreen from "./SchoolSetupScreen";
import ParentPortalScreen from "./ParentPortalScreen";

type MoreView = "menu" | "setup" | "portal";

const roleLabels: Record<string, string> = {
  admin: "Administrator",
  subject_teacher: "Subject teacher",
  form_teacher: "Form teacher",
  parent: "Parent",
};

export default function MoreScreen() {
  const { mode, user } = useAppData();
  const [view, setView] = useState<MoreView>("menu");

  if (view === "setup") {
    return <SubScreen title="School setup" onBack={() => setView("menu")} content={<SchoolSetupScreen />} />;
  }
  if (view === "portal") {
    return <SubScreen title="Parent portal" onBack={() => setView("menu")} content={<ParentPortalScreen />} />;
  }

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.eyebrow}>Workspace</Text>
      <Text style={styles.title}>More</Text>

      {mode === "live" && user ? (
        <Card style={styles.account}>
          <Avatar name={user.name} size={48} tone={colors.indigo} />
          <View style={{ flex: 1 }}>
            <Text style={styles.accountName}>{user.name}</Text>
            <Text style={styles.accountMeta}>{user.email}</Text>
          </View>
          <Pill label={roleLabels[user.role] ?? user.role} tone="clay" />
        </Card>
      ) : (
        <Card style={styles.account}>
          <Avatar name="Demo User" size={48} tone={colors.indigo} />
          <View style={{ flex: 1 }}>
            <Text style={styles.accountName}>Demo workspace</Text>
            <Text style={styles.accountMeta}>Sample data · not signed in</Text>
          </View>
          <Pill label="Offline" tone="neutral" />
        </Card>
      )}

      <View style={styles.menu}>
        <MenuRow icon="settings-outline" label="School setup" caption="Profile, staff and classes" onPress={() => setView("setup")} />
        <MenuRow icon="id-card-outline" label="Parent results portal" caption="Look up published results" onPress={() => setView("portal")} />
      </View>

      {mode === "live" ? (
        <View style={styles.signOut}>
          <SignOutButton />
          <Text style={styles.foot}>Signed in to your Convex deployment · ClassLedger</Text>
        </View>
      ) : (
        <Text style={styles.foot}>Set EXPO_PUBLIC_CONVEX_URL to connect the live school backend.</Text>
      )}
    </ScrollView>
  );
}

function SubScreen({ title, onBack, content }: { title: string; onBack: () => void; content: ReactNode }) {
  return (
    <View style={styles.subRoot}>
      <View style={styles.subHeader}>
        <Pressable onPress={onBack} style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
          <Ionicons name="chevron-back" size={18} color={colors.indigo} />
          <Text style={styles.backText}>Back</Text>
        </Pressable>
        <Text style={styles.subTitle}>{title}</Text>
      </View>
      <View style={{ flex: 1 }}>{content}</View>
    </View>
  );
}

function MenuRow({ icon, label, caption, onPress }: { icon: ComponentProps<typeof Ionicons>["name"]; label: string; caption: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
      <View style={styles.menuIcon}>
        <Ionicons name={icon} size={19} color={colors.indigo} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.menuLabel}>{label}</Text>
        <Text style={styles.menuCaption}>{caption}</Text>
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.inkSoft} />
    </Pressable>
  );
}

function SignOutButton() {
  const { signOut } = useAuthActions();
  return (
    <Pressable onPress={() => void signOut()} style={({ pressed }) => [styles.signOutButton, pressed && styles.pressed]}>
      <Ionicons name="log-out-outline" size={18} color={colors.danger} />
      <Text style={styles.signOutText}>Sign out</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: 18, paddingBottom: 32 },
  eyebrow: { fontFamily: fonts.medium, fontSize: 12, color: colors.clay, letterSpacing: 0.4, textTransform: "uppercase" },
  title: { fontFamily: fonts.displayBold, fontSize: 26, color: colors.ink, marginTop: 4, marginBottom: 16 },
  account: { flexDirection: "row", alignItems: "center", gap: 12 },
  accountName: { fontFamily: fonts.semibold, fontSize: 16, color: colors.ink },
  accountMeta: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkSoft, marginTop: 1 },
  menu: { marginTop: 20, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, overflow: "hidden", ...shadow.card },
  menuRow: { flexDirection: "row", alignItems: "center", gap: 12, padding: 16 },
  menuIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: "#e6e3f2", alignItems: "center", justifyContent: "center" },
  menuLabel: { fontFamily: fonts.semibold, fontSize: 14, color: colors.ink },
  menuCaption: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkSoft, marginTop: 1 },
  signOut: { marginTop: 24, gap: 14 },
  signOutButton: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, borderWidth: 1, borderColor: colors.line, borderRadius: radius.sm, paddingVertical: 13, backgroundColor: colors.surface },
  signOutText: { fontFamily: fonts.semibold, fontSize: 14, color: colors.danger },
  foot: { fontFamily: fonts.regular, fontSize: 11, color: colors.inkSoft, textAlign: "center", marginTop: 4 },
  pressed: { opacity: 0.7 },
  subRoot: { flex: 1 },
  subHeader: { flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 18, paddingTop: 14 },
  backButton: { flexDirection: "row", alignItems: "center", gap: 2, backgroundColor: "#e6e3f2", borderRadius: radius.pill, paddingLeft: 6, paddingRight: 12, paddingVertical: 7 },
  backText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.indigo },
  subTitle: { fontFamily: fonts.display, fontSize: 17, color: colors.ink },
});
