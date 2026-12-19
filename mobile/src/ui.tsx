import type { ReactNode } from "react";
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { colors, fonts, radius, shadow } from "./theme";

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

type Tone = "indigo" | "clay" | "gold" | "green" | "neutral";

const pillTones: Record<Tone, { bg: string; fg: string }> = {
  indigo: { bg: "#e6e3f2", fg: colors.indigo },
  clay: { bg: "#f8e2d9", fg: colors.clayDeep },
  gold: { bg: "#fbeecf", fg: "#8a5f12" },
  green: { bg: "#e0efe7", fg: colors.green },
  neutral: { bg: colors.surfaceAlt, fg: colors.inkSoft },
};

export function Pill({ label, tone = "neutral" }: { label: string; tone?: Tone }) {
  const t = pillTones[tone];
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      <Text style={[styles.pillText, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

export function Avatar({ name, size = 44, tone = colors.indigo }: { name: string; size?: number; tone?: string }) {
  const text = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 3, backgroundColor: tone, alignItems: "center", justifyContent: "center" }}>
      <Text style={{ color: colors.surface, fontFamily: fonts.semibold, fontSize: size * 0.36 }}>{text}</Text>
    </View>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{children}</Text>
      {action}
    </View>
  );
}

export function StatTile({ label, value, caption, accent }: { label: string; value: string; caption?: string; accent?: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={[styles.statValue, accent ? { color: accent } : null]}>{value}</Text>
      {caption ? <Text style={styles.statCaption}>{caption}</Text> : null}
    </View>
  );
}

export function ScoreBar({ total }: { total: number }) {
  const tone = total >= 70 ? colors.green : total >= 50 ? colors.gold : colors.danger;
  return (
    <View style={styles.barTrack}>
      <View style={[styles.barFill, { width: `${Math.max(2, Math.min(100, total))}%`, backgroundColor: tone }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    ...shadow.card,
  },
  pill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, alignSelf: "flex-start" },
  pillText: { fontFamily: fonts.semibold, fontSize: 11, letterSpacing: 0.3 },
  sectionRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 10 },
  sectionTitle: { fontFamily: fonts.display, fontSize: 19, color: colors.ink },
  stat: { flex: 1, backgroundColor: colors.surface, borderRadius: radius.md, borderWidth: 1, borderColor: colors.line, padding: 14, ...shadow.card },
  statLabel: { fontFamily: fonts.medium, fontSize: 12, color: colors.inkSoft },
  statValue: { fontFamily: fonts.displayBold, fontSize: 26, color: colors.ink, marginTop: 6 },
  statCaption: { fontFamily: fonts.regular, fontSize: 11, color: colors.inkSoft, marginTop: 2 },
  barTrack: { height: 6, borderRadius: 999, backgroundColor: colors.surfaceAlt, overflow: "hidden" },
  barFill: { height: 6, borderRadius: 999 },
});
