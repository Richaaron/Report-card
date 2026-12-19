import type { ComponentProps } from "react";
import { ScrollView, StyleSheet, Text, View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Avatar, Card, Pill, SectionTitle, StatTile } from "../ui";
import { colors, fonts, radius, shadow } from "../theme";
import { classAverage, gradeFor, students, studentAverage } from "../data";
import { useAppData } from "../app-data";
import type { TabKey } from "../tabs";

export default function OverviewScreen({ onNavigate }: { onNavigate: (tab: TabKey) => void }) {
  const { user } = useAppData();
  const avg = classAverage();
  const ranked = [...students]
    .map((s) => ({ s, avg: studentAverage(s.id) }))
    .sort((a, b) => a.avg - b.avg);
  const attention = ranked.filter((r) => r.avg < 75);

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.eyebrow}>Primary 5 A · 2025/26 · Second term</Text>
      <Text style={styles.title}>Good morning, {user?.name ?? "Mrs. Bello"}</Text>
      <Text style={styles.subtitle}>Here is how your class is tracking this term.</Text>

      <LinearGradient colors={[colors.clay, "#e08a4a"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <View>
          <Text style={styles.heroLabel}>Class average</Text>
          <Text style={styles.heroValue}>{avg.toFixed(1)}%</Text>
          <Text style={styles.heroCaption}>{gradeFor(avg)} · {students.length} students enrolled</Text>
        </View>
        <View style={styles.heroBadge}>
          <Ionicons name="sparkles-outline" size={16} color={colors.clayDeep} />
          <Text style={styles.heroBadgeText}>On track</Text>
        </View>
      </LinearGradient>

      <View style={styles.statsRow}>
        <StatTile label="Students" value={`${students.length}`} caption="Active" />
        <StatTile label="Reports due" value="12" caption="This week" />
        <StatTile label="Outstanding" value={`${attention.length}`} caption="Below 75%" accent={colors.clay} />
      </View>

      <View style={styles.section}>
        <SectionTitle>Quick actions</SectionTitle>
        <View style={styles.actions}>
          <ActionTile icon="create-outline" label="Enter scores" onPress={() => onNavigate("scores")} />
          <ActionTile icon="stats-chart-outline" label="Broadsheet" onPress={() => onNavigate("broadsheet")} />
          <ActionTile icon="document-text-outline" label="Report cards" onPress={() => onNavigate("reports")} />
          <ActionTile icon="people-outline" label="Students" onPress={() => onNavigate("students")} />
        </View>
      </View>

      <View style={styles.section}>
        <SectionTitle action={<Pill label={`${attention.length} flagged`} tone="clay" />}>Needs attention</SectionTitle>
        <Card style={styles.list}>
          {attention.map(({ s, avg: a }, i) => (
            <View key={s.id} style={[styles.row, i > 0 && styles.rowDivider]}>
              <Avatar name={`${s.firstName} ${s.lastName}`} size={40} tone={colors.clay} />
              <View style={styles.rowBody}>
                <Text style={styles.rowName}>{s.firstName} {s.lastName}</Text>
                <Text style={styles.rowMeta}>{s.admissionNumber} · {s.className}</Text>
              </View>
              <Text style={styles.rowScore}>{a.toFixed(1)}%</Text>
            </View>
          ))}
        </Card>
      </View>
    </ScrollView>
  );
}

function ActionTile({ icon, label, onPress }: { icon: ComponentProps<typeof Ionicons>["name"]; label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.action, pressed && styles.pressed]}>
      <View style={styles.actionIcon}>
        <Ionicons name={icon} size={20} color={colors.indigo} />
      </View>
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: 18, paddingBottom: 32 },
  eyebrow: { fontFamily: fonts.medium, fontSize: 12, color: colors.clay, letterSpacing: 0.4, textTransform: "uppercase" },
  title: { fontFamily: fonts.displayBold, fontSize: 26, color: colors.ink, marginTop: 4 },
  subtitle: { fontFamily: fonts.regular, fontSize: 14, color: colors.inkSoft, marginTop: 2, marginBottom: 18 },
  hero: { borderRadius: radius.lg, padding: 20, flexDirection: "row", alignItems: "center", justifyContent: "space-between", ...shadow.card },
  heroLabel: { fontFamily: fonts.medium, fontSize: 13, color: "#fff3ea" },
  heroValue: { fontFamily: fonts.displayBold, fontSize: 42, color: colors.white, marginTop: 2 },
  heroCaption: { fontFamily: fonts.regular, fontSize: 12, color: "#ffe6d8", marginTop: 2 },
  heroBadge: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#fff2ea", paddingHorizontal: 10, paddingVertical: 6, borderRadius: radius.pill },
  heroBadgeText: { fontFamily: fonts.semibold, fontSize: 12, color: colors.clayDeep },
  statsRow: { flexDirection: "row", gap: 10, marginTop: 14 },
  section: { marginTop: 24 },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  action: { width: "48%", flexGrow: 1, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, padding: 14, flexDirection: "row", alignItems: "center", gap: 10, ...shadow.card },
  actionIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: "#e6e3f2", alignItems: "center", justifyContent: "center" },
  actionLabel: { fontFamily: fonts.semibold, fontSize: 14, color: colors.ink },
  pressed: { opacity: 0.7 },
  list: { padding: 0 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  rowDivider: { borderTopWidth: 1, borderTopColor: colors.line },
  rowBody: { flex: 1 },
  rowName: { fontFamily: fonts.semibold, fontSize: 14, color: colors.ink },
  rowMeta: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkSoft, marginTop: 1 },
  rowScore: { fontFamily: fonts.display, fontSize: 18, color: colors.clay },
});
