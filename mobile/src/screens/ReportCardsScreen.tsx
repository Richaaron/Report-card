import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Avatar, Card, Pill, ScoreBar } from "../ui";
import { colors, fonts, radius, shadow } from "../theme";
import { gradeFor, positions, students, studentAverage, subjectTotal, subjects } from "../data";

const traits: { label: string; rating: string }[] = [
  { label: "Punctuality", rating: "A" },
  { label: "Neatness", rating: "B" },
  { label: "Class participation", rating: "A" },
  { label: "Leadership", rating: "B" },
];

export default function ReportCardsScreen() {
  const rank = positions();
  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.eyebrow}>Term reports</Text>
      <Text style={styles.title}>Report cards</Text>
      <Text style={styles.subtitle}>{students.length} cards ready · Second term 2025/26</Text>

      {students.map((s) => {
        const avg = studentAverage(s.id);
        return (
          <Card key={s.id} style={styles.card}>
            <View style={styles.head}>
              <Avatar name={`${s.firstName} ${s.lastName}`} size={48} tone={colors.indigo} />
              <View style={{ flex: 1 }}>
                <Text style={styles.name}>{s.firstName} {s.lastName}</Text>
                <Text style={styles.meta}>{s.admissionNumber} · {s.className}</Text>
              </View>
              <Pill label={`Pos. ${rank[s.id]}/${students.length}`} tone="gold" />
            </View>

            <View style={styles.summary}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryValue}>{avg.toFixed(1)}%</Text>
                <Text style={styles.summaryLabel}>Term average</Text>
              </View>
              <View style={styles.dividerV} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryValue}>{gradeFor(avg)}</Text>
                <Text style={styles.summaryLabel}>Overall grade</Text>
              </View>
              <View style={styles.dividerV} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryValue}>{subjects.length}</Text>
                <Text style={styles.summaryLabel}>Subjects</Text>
              </View>
            </View>

            <ScoreBar total={avg} />

            <View style={styles.subjects}>
              {subjects.map((sub, i) => {
                const t = subjectTotal(s.id, i);
                return (
                  <View key={sub} style={[styles.subRow, i > 0 && styles.subDivider]}>
                    <Text style={styles.subName} numberOfLines={1}>{sub}</Text>
                    <Text style={styles.subScore}>{t}</Text>
                    <View style={[styles.gradeTag, { backgroundColor: t >= 70 ? "#e0efe7" : t >= 50 ? "#fbeecf" : "#f8e2d9" }]}>
                      <Text style={[styles.gradeTagText, { color: t >= 70 ? colors.green : t >= 50 ? "#8a5f12" : colors.clayDeep }]}>
                        {gradeFor(t)}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>

            <Text style={styles.traitHeading}>Affective traits</Text>
            <View style={styles.traits}>
              {traits.map((t) => (
                <View key={t.label} style={styles.trait}>
                  <Text style={styles.traitLabel}>{t.label}</Text>
                  <View style={styles.traitRating}>
                    <Text style={styles.traitRatingText}>{t.rating}</Text>
                  </View>
                </View>
              ))}
            </View>

            <View style={styles.footer}>
              <Ionicons name="document-text-outline" size={16} color={colors.indigo} />
              <Text style={styles.footerText}>Signed by Mrs. Bello · Class teacher</Text>
            </View>
          </Card>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 18, paddingBottom: 32 },
  eyebrow: { fontFamily: fonts.medium, fontSize: 12, color: colors.clay, letterSpacing: 0.4, textTransform: "uppercase" },
  title: { fontFamily: fonts.displayBold, fontSize: 26, color: colors.ink, marginTop: 4 },
  subtitle: { fontFamily: fonts.regular, fontSize: 13, color: colors.inkSoft, marginTop: 2, marginBottom: 16 },
  card: { gap: 14, marginBottom: 16 },
  head: { flexDirection: "row", alignItems: "center", gap: 12 },
  name: { fontFamily: fonts.semibold, fontSize: 16, color: colors.ink },
  meta: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkSoft, marginTop: 1 },
  summary: { flexDirection: "row", alignItems: "center", backgroundColor: colors.surfaceAlt, borderRadius: radius.sm, paddingVertical: 12 },
  summaryItem: { flex: 1, alignItems: "center" },
  summaryValue: { fontFamily: fonts.displayBold, fontSize: 20, color: colors.ink },
  summaryLabel: { fontFamily: fonts.regular, fontSize: 11, color: colors.inkSoft, marginTop: 2 },
  dividerV: { width: 1, height: 32, backgroundColor: colors.lineStrong },
  subjects: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.sm, overflow: "hidden" },
  subRow: { flexDirection: "row", alignItems: "center", paddingHorizontal: 12, paddingVertical: 9, gap: 10 },
  subDivider: { borderTopWidth: 1, borderTopColor: colors.line },
  subName: { flex: 1, fontFamily: fonts.regular, fontSize: 13, color: colors.ink },
  subScore: { fontFamily: fonts.semibold, fontSize: 13, color: colors.ink, width: 30, textAlign: "right" },
  gradeTag: { width: 26, height: 24, borderRadius: 8, alignItems: "center", justifyContent: "center" },
  gradeTagText: { fontFamily: fonts.bold, fontSize: 12 },
  traitHeading: { fontFamily: fonts.display, fontSize: 16, color: colors.ink },
  traits: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  trait: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.surfaceAlt, borderRadius: radius.pill, paddingLeft: 12, paddingRight: 4, paddingVertical: 4 },
  traitLabel: { fontFamily: fonts.medium, fontSize: 12, color: colors.inkSoft },
  traitRating: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.indigo, alignItems: "center", justifyContent: "center" },
  traitRatingText: { fontFamily: fonts.bold, fontSize: 11, color: colors.surface },
  footer: { flexDirection: "row", alignItems: "center", gap: 8, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 12, ...shadow.card },
  footerText: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkSoft },
});
