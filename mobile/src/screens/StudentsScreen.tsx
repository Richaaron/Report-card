import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Avatar, Card, Pill } from "../ui";
import { colors, fonts, radius, shadow } from "../theme";
import { students, studentAverage } from "../data";

export default function StudentsScreen() {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return students;
    return students.filter((s) =>
      `${s.firstName} ${s.lastName} ${s.admissionNumber}`.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <View style={styles.wrap}>
      <Text style={styles.eyebrow}>Student register</Text>
      <Text style={styles.title}>Students</Text>

      <View style={styles.search}>
        <Ionicons name="search-outline" size={18} color={colors.inkSoft} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search name or admission number"
          placeholderTextColor={colors.inkSoft}
          style={styles.searchInput}
        />
      </View>

      <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
        {filtered.map((s) => (
          <Card key={s.id} style={styles.student}>
            <Avatar name={`${s.firstName} ${s.lastName}`} size={46} tone={s.gender === "Female" ? colors.clay : colors.indigo} />
            <View style={styles.body}>
              <Text style={styles.name}>{s.firstName} {s.lastName}</Text>
              <Text style={styles.meta}>{s.admissionNumber} · {s.className}</Text>
              <View style={styles.tags}>
                <Pill label={s.gender} tone="indigo" />
                <Pill label={s.status} tone={s.status === "Active" ? "green" : "gold"} />
              </View>
            </View>
            <View style={styles.score}>
              <Text style={styles.scoreValue}>{studentAverage(s.id).toFixed(1)}%</Text>
              <Text style={styles.scoreLabel}>term avg</Text>
            </View>
          </Card>
        ))}
        {filtered.length === 0 && (
          <Text style={styles.empty}>No students match “{query}”.</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 18, paddingTop: 18 },
  eyebrow: { fontFamily: fonts.medium, fontSize: 12, color: colors.clay, letterSpacing: 0.4, textTransform: "uppercase" },
  title: { fontFamily: fonts.displayBold, fontSize: 26, color: colors.ink, marginTop: 4, marginBottom: 14 },
  search: { flexDirection: "row", alignItems: "center", gap: 8, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.line, borderRadius: radius.pill, paddingHorizontal: 16, paddingVertical: 12, ...shadow.card },
  searchInput: { flex: 1, fontFamily: fonts.regular, fontSize: 14, color: colors.ink, padding: 0 },
  list: { paddingTop: 16, paddingBottom: 28, gap: 12 },
  student: { flexDirection: "row", alignItems: "center", gap: 12 },
  body: { flex: 1, gap: 4 },
  name: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink },
  meta: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkSoft },
  tags: { flexDirection: "row", gap: 6, marginTop: 2 },
  score: { alignItems: "flex-end" },
  scoreValue: { fontFamily: fonts.displayBold, fontSize: 18, color: colors.ink },
  scoreLabel: { fontFamily: fonts.regular, fontSize: 10, color: colors.inkSoft },
  empty: { fontFamily: fonts.regular, fontSize: 14, color: colors.inkSoft, textAlign: "center", marginTop: 24 },
});
