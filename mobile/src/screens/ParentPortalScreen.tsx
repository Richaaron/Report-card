import { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "convex/react";
import { Avatar, Card, Pill, ScoreBar } from "../ui";
import { colors, fonts, radius, shadow } from "../theme";
import { useAppData } from "../app-data";
import { api, type PortalReport, type PortalResult } from "../convexApi";

export default function ParentPortalScreen() {
  const { mode } = useAppData();
  return (
    <View style={styles.wrap}>
      {mode === "live" ? <PortalLive /> : <PortalDemo />}
    </View>
  );
}

function PortalLive() {
  const [input, setInput] = useState("");
  const [submitted, setSubmitted] = useState("");
  const result = useQuery(
    api.parentPortal.getPublishedReports,
    submitted ? { portalId: submitted } : "skip",
  ) as PortalResult | undefined;

  const notFound = submitted.length > 0 && result === null;

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <Text style={styles.eyebrow}>Parent portal</Text>
      <Text style={styles.title}>Student results</Text>
      <Text style={styles.subtitle}>Enter the private portal ID issued by the school to view published results.</Text>

      <View style={styles.search}>
        <Ionicons name="key-outline" size={18} color={colors.inkSoft} />
        <TextInput
          value={input}
          onChangeText={setInput}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="Paste portal ID"
          placeholderTextColor={colors.inkSoft}
          style={styles.searchInput}
        />
      </View>
      <Pressable onPress={() => setSubmitted(input.trim())} style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
        <Text style={styles.buttonText}>View results</Text>
        <Ionicons name="chevron-forward" size={16} color={colors.surface} />
      </Pressable>

      {submitted === "" ? null : result === undefined ? (
        <View style={styles.center}>
          <ActivityIndicator color={colors.indigo} />
          <Text style={styles.centerText}>Checking that portal ID…</Text>
        </View>
      ) : notFound ? (
        <View style={styles.error}>
          <Ionicons name="alert-circle-outline" size={16} color={colors.danger} />
          <Text style={styles.errorText}>That portal ID is invalid. Check it and try again.</Text>
        </View>
      ) : result ? (
        <View style={styles.results}>
          <View style={styles.studentRow}>
            <Avatar name={`${result.student.firstName} ${result.student.lastName}`} size={48} tone={colors.indigo} />
            <View style={{ flex: 1 }}>
              <Text style={styles.studentName}>
                {result.student.firstName} {result.student.lastName}
              </Text>
              <Text style={styles.studentMeta}>{result.reports.length} published report(s)</Text>
            </View>
          </View>
          {result.reports.length === 0 ? (
            <Text style={styles.empty}>No reports have been published for this student yet.</Text>
          ) : (
            result.reports.map((report) => <ReportCardView key={report._id} report={report} />)
          )}
        </View>
      ) : null}
    </ScrollView>
  );
}

function ReportCardView({ report }: { report: PortalReport }) {
  return (
    <Card style={styles.report}>
      <View style={styles.reportHead}>
        <Text style={styles.reportTitle}>
          {report.termName ?? "Term"} · {report.className ?? "Class"}
        </Text>
        {typeof report.classPosition === "number" ? <Pill label={`Position ${report.classPosition}`} tone="gold" /> : null}
      </View>
      {typeof report.termAverage === "number" ? (
        <View style={styles.avgBlock}>
          <Text style={styles.avgValue}>{report.termAverage}%</Text>
          <Text style={styles.avgLabel}>Term average</Text>
          <ScoreBar total={report.termAverage} />
        </View>
      ) : null}
      <View style={styles.scores}>
        {report.scores.map((score, i) => (
          <View key={score._id} style={[styles.scoreRow, i > 0 && styles.scoreDivider]}>
            <Text style={styles.scoreName} numberOfLines={1}>
              {score.subject}
            </Text>
            <Text style={styles.scoreValue}>{score.total ?? score.eccdeMilestone ?? "—"}</Text>
            <View style={styles.gradeTag}>
              <Text style={styles.gradeText}>{score.grade ?? "—"}</Text>
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}

function PortalDemo() {
  const sampleScores = [
    { name: "English Studies", total: 84, grade: "A" },
    { name: "Mathematics", total: 91, grade: "A" },
    { name: "Basic Science & Technology", total: 76, grade: "B" },
    { name: "Social & Citizenship Studies", total: 68, grade: "C" },
    { name: "Cultural & Creative Arts (CCA)", total: 88, grade: "A" },
  ];
  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.demoBadge}>
        <Pill label="Sample report" tone="neutral" />
      </View>
      <Text style={styles.eyebrow}>Parent portal</Text>
      <Text style={styles.title}>Student results</Text>
      <Text style={styles.subtitle}>
        This is a preview of what a parent sees. The live portal looks up published results by portal ID.
      </Text>

      <View style={styles.studentRow}>
        <Avatar name="Adaeze Okafor" size={48} tone={colors.indigo} />
        <View style={{ flex: 1 }}>
          <Text style={styles.studentName}>Adaeze Okafor</Text>
          <Text style={styles.studentMeta}>Primary 5 A · 1 published report</Text>
        </View>
      </View>

      <Card style={styles.report}>
        <View style={styles.reportHead}>
          <Text style={styles.reportTitle}>Second Term · Primary 5 A</Text>
          <Pill label="Position 2" tone="gold" />
        </View>
        <View style={styles.avgBlock}>
          <Text style={styles.avgValue}>86.4%</Text>
          <Text style={styles.avgLabel}>Term average</Text>
          <ScoreBar total={86.4} />
        </View>
        <View style={styles.scores}>
          {sampleScores.map((score, i) => (
            <View key={score.name} style={[styles.scoreRow, i > 0 && styles.scoreDivider]}>
              <Text style={styles.scoreName} numberOfLines={1}>
                {score.name}
              </Text>
              <Text style={styles.scoreValue}>{score.total}</Text>
              <View style={styles.gradeTag}>
                <Text style={styles.gradeText}>{score.grade}</Text>
              </View>
            </View>
          ))}
        </View>
      </Card>

      <Text style={styles.foot}>Set EXPO_PUBLIC_CONVEX_URL to look up real published results.</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  content: { padding: 18, paddingBottom: 32 },
  eyebrow: { fontFamily: fonts.medium, fontSize: 12, color: colors.clay, letterSpacing: 0.4, textTransform: "uppercase" },
  title: { fontFamily: fonts.displayBold, fontSize: 26, color: colors.ink, marginTop: 4 },
  subtitle: { fontFamily: fonts.regular, fontSize: 13, color: colors.inkSoft, marginTop: 4, marginBottom: 16, lineHeight: 19 },
  search: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 12, ...shadow.card },
  searchInput: { flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.ink, padding: 0 },
  button: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, backgroundColor: colors.indigo, borderRadius: radius.sm, paddingVertical: 14, marginTop: 12 },
  pressed: { opacity: 0.75 },
  buttonText: { fontFamily: fonts.semibold, fontSize: 15, color: colors.surface },
  center: { alignItems: "center", gap: 8, marginTop: 24 },
  centerText: { fontFamily: fonts.regular, fontSize: 13, color: colors.inkSoft },
  error: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: "#fbe6e2", borderRadius: radius.sm, padding: 12, marginTop: 16 },
  errorText: { flex: 1, fontFamily: fonts.medium, fontSize: 13, color: colors.danger },
  results: { marginTop: 20, gap: 16 },
  demoBadge: { alignItems: "flex-end", marginBottom: 6 },
  studentRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  studentName: { fontFamily: fonts.semibold, fontSize: 16, color: colors.ink },
  studentMeta: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkSoft, marginTop: 1 },
  empty: { fontFamily: fonts.regular, fontSize: 13, color: colors.inkSoft, textAlign: "center", marginTop: 8 },
  report: { gap: 14 },
  reportHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  reportTitle: { flex: 1, fontFamily: fonts.display, fontSize: 17, color: colors.ink },
  avgBlock: { gap: 6 },
  avgValue: { fontFamily: fonts.displayBold, fontSize: 30, color: colors.ink },
  avgLabel: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkSoft, marginBottom: 4 },
  scores: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.sm, overflow: "hidden" },
  scoreRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 9, gap: 10 },
  scoreDivider: { borderTopWidth: 1, borderTopColor: colors.line },
  scoreName: { flex: 1, fontFamily: fonts.regular, fontSize: 13, color: colors.ink },
  scoreValue: { fontFamily: fonts.semibold, fontSize: 13, color: colors.ink, width: 34, textAlign: "right" },
  gradeTag: { width: 26, height: 24, borderRadius: 8, alignItems: "center", justifyContent: "center", backgroundColor: "#e6e3f2" },
  gradeText: { fontFamily: fonts.bold, fontSize: 12, color: colors.indigo },
  foot: { fontFamily: fonts.regular, fontSize: 11, color: colors.inkSoft, marginTop: 20, textAlign: "center" },
});
