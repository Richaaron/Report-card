import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Avatar, Card, Pill, ScoreBar } from "../ui";
import { colors, fonts, radius, shadow } from "../theme";
import { baseScores, students, subjects, gradeFor, remarkFor } from "../data";

type Draft = { ca1: string; ca2: string; exam: string };

const clamp = (raw: string, max: number) => {
  const n = Number(raw.replace(/[^0-9]/g, "")) || 0;
  return Math.min(max, n);
};

export default function ScoreEntryScreen() {
  const [subject, setSubject] = useState(subjects[1]);
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() =>
    Object.fromEntries(
      students.map((s) => {
        const b = baseScores[s.id] ?? { ca1: 15, ca2: 15, exam: 45 };
        return [s.id, { ca1: String(b.ca1), ca2: String(b.ca2), exam: String(b.exam) }];
      })
    )
  );

  const update = (id: string, field: keyof Draft, raw: string) => {
    setDrafts((prev) => ({ ...prev, [id]: { ...prev[id], [field]: raw } }));
  };

  const summary = useMemo(() => {
    const totals = students.map((s) => {
      const d = drafts[s.id];
      return clamp(d.ca1, 20) + clamp(d.ca2, 20) + clamp(d.exam, 60);
    });
    const avg = totals.reduce((a, b) => a + b, 0) / totals.length;
    return { avg, entered: totals.filter((t) => t > 0).length };
  }, [drafts]);

  return (
    <View style={styles.wrap}>
      <Text style={styles.eyebrow}>Subject teacher</Text>
      <Text style={styles.title}>Score entry</Text>

      <View style={styles.subjectHeader}>
        <Text style={styles.subjectLabel}>Subject</Text>
        <Pill label={`${summary.entered}/${students.length} entered`} tone="green" />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {subjects.map((s) => {
          const active = s === subject;
          return (
            <Pressable key={s} onPress={() => setSubject(s)} style={[styles.chip, active && styles.chipActive]}>
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{s}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.banner}>
        <Ionicons name="information-circle-outline" size={16} color={colors.indigo} />
        <Text style={styles.bannerText}>
          Only students registered for {subject} appear here.
        </Text>
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {students.map((s) => {
          const d = drafts[s.id];
          const total = clamp(d.ca1, 20) + clamp(d.ca2, 20) + clamp(d.exam, 60);
          return (
            <Card key={s.id} style={styles.student}>
              <View style={styles.stuHead}>
                <Avatar name={`${s.firstName} ${s.lastName}`} size={38} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.stuName}>{s.firstName} {s.lastName}</Text>
                  <Text style={styles.stuMeta}>{s.admissionNumber}</Text>
                </View>
                <View style={styles.totalChip}>
                  <Text style={styles.totalValue}>{total}</Text>
                  <Text style={styles.totalGrade}>Grade {gradeFor(total)}</Text>
                </View>
              </View>
              <View style={styles.inputs}>
                <Field label="CA 1" max={20} value={d.ca1} onChange={(v) => update(s.id, "ca1", v)} />
                <Field label="CA 2" max={20} value={d.ca2} onChange={(v) => update(s.id, "ca2", v)} />
                <Field label="Exam" max={60} value={d.exam} onChange={(v) => update(s.id, "exam", v)} />
              </View>
              <ScoreBar total={total} />
              <Text style={styles.remark}>{remarkFor(total)}</Text>
            </Card>
          );
        })}
      </ScrollView>
    </View>
  );
}

function Field({ label, max, value, onChange }: { label: string; max: number; value: string; onChange: (v: string) => void }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label} · {max}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        keyboardType="number-pad"
        maxLength={2}
        style={styles.fieldInput}
        placeholder="0"
        placeholderTextColor={colors.inkSoft}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingTop: 18 },
  eyebrow: { fontFamily: fonts.medium, fontSize: 12, color: colors.clay, letterSpacing: 0.4, textTransform: "uppercase", paddingHorizontal: 18 },
  title: { fontFamily: fonts.displayBold, fontSize: 26, color: colors.ink, marginTop: 4, paddingHorizontal: 18 },
  subjectHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 18, marginTop: 14 },
  subjectLabel: { fontFamily: fonts.semibold, fontSize: 13, color: colors.inkSoft },
  chips: { gap: 8, paddingHorizontal: 18, paddingVertical: 10 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: radius.pill, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line },
  chipActive: { backgroundColor: colors.indigo, borderColor: colors.indigo },
  chipText: { fontFamily: fonts.medium, fontSize: 13, color: colors.inkSoft },
  chipTextActive: { color: colors.surface },
  banner: { flexDirection: "row", alignItems: "center", gap: 8, marginHorizontal: 18, backgroundColor: "#e6e3f2", borderRadius: radius.sm, padding: 12 },
  bannerText: { flex: 1, fontFamily: fonts.regular, fontSize: 12, color: colors.indigo },
  list: { padding: 18, paddingBottom: 32, gap: 12 },
  student: { gap: 12 },
  stuHead: { flexDirection: "row", alignItems: "center", gap: 10 },
  stuName: { fontFamily: fonts.semibold, fontSize: 14, color: colors.ink },
  stuMeta: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkSoft },
  totalChip: { alignItems: "center", backgroundColor: colors.surfaceAlt, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 6 },
  totalValue: { fontFamily: fonts.displayBold, fontSize: 20, color: colors.ink },
  totalGrade: { fontFamily: fonts.medium, fontSize: 10, color: colors.inkSoft },
  inputs: { flexDirection: "row", gap: 10 },
  field: { flex: 1, gap: 4 },
  fieldLabel: { fontFamily: fonts.medium, fontSize: 11, color: colors.inkSoft },
  fieldInput: { backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.lineStrong, borderRadius: radius.sm, paddingHorizontal: 12, paddingVertical: 10, fontFamily: fonts.semibold, fontSize: 16, color: colors.ink },
  remark: { fontFamily: fonts.medium, fontSize: 12, color: colors.inkSoft },
});
