import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Avatar, Card, Pill, SectionTitle, StatTile } from "../ui";
import { colors, fonts, radius } from "../theme";
import { useAppData } from "../app-data";
import type { SetupClass, SetupUser } from "../convexApi";

const DEMO_STAFF: SetupUser[] = [
  { id: "u1", name: "School Administrator", email: "admin@classledger.app", role: "admin", isActive: true },
  { id: "u2", name: "Mrs. Bello", email: "bello@classledger.app", role: "form_teacher", teacherRoles: ["form_teacher", "subject_teacher"], isActive: true },
  { id: "u3", name: "Mr. Adeyemi", email: "adeyemi@classledger.app", role: "subject_teacher", teacherRoles: ["subject_teacher"], isActive: true },
];

const DEMO_CLASSES: SetupClass[] = [
  { _id: "c1", name: "Primary 5", arm: "A", section: "middle_basic" },
  { _id: "c2", name: "JSS 2", arm: "Gold", section: "jss" },
];

const roleLabels: Record<string, string> = {
  admin: "Administrator",
  form_teacher: "Form teacher",
  subject_teacher: "Subject teacher",
  parent: "Parent",
};

const roleTones: Record<string, "clay" | "gold" | "indigo" | "green" | "neutral"> = {
  admin: "clay",
  form_teacher: "gold",
  subject_teacher: "indigo",
  parent: "green",
};

const sectionLabels: Record<string, string> = {
  pre_nursery: "Pre-nursery",
  nursery: "Nursery",
  lower_basic: "Lower basic",
  middle_basic: "Middle basic",
  jss: "Junior secondary",
  sss: "Senior secondary",
};

export default function SchoolSetupScreen() {
  const { mode, settings, setup } = useAppData();
  const staff = setup?.users ?? DEMO_STAFF;
  const classes = setup?.classes ?? DEMO_CLASSES;
  const subjectCount = setup?.subjects.length ?? 11;
  const studentCount = setup?.students.length ?? 5;
  const session = setup?.sessions.find((s) => s.isCurrent)?.name ?? "2025/2026";
  const live = mode === "live";

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.titleRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>Administration</Text>
          <Text style={styles.title}>School setup</Text>
        </View>
        <Pill label={live ? "Live" : "Sample"} tone={live ? "green" : "neutral"} />
      </View>

      <Card style={styles.profile}>
        <View style={styles.profileHead}>
          <View style={styles.profileMark}>
            <Ionicons name="business-outline" size={20} color={colors.indigo} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.schoolName}>{settings?.schoolName ?? "Greenfield Academy"}</Text>
            {settings?.motto ? <Text style={styles.motto}>{settings.motto}</Text> : null}
          </View>
        </View>
        <Text style={styles.address}>{settings?.address ?? "12 Adeola Odeku Street, Victoria Island, Lagos"}</Text>
        <View style={styles.weights}>
          <Pill label={`CA1 / ${settings?.ca1Max ?? 20}`} tone="indigo" />
          <Pill label={`CA2 / ${settings?.ca2Max ?? 20}`} tone="indigo" />
          <Pill label={`Exam / ${settings?.examMax ?? 60}`} tone="indigo" />
          <Pill label={`Session ${session}`} tone="gold" />
        </View>
      </Card>

      <View style={styles.statsRow}>
        <StatTile label="Staff" value={`${staff.length}`} caption="Accounts" />
        <StatTile label="Students" value={`${studentCount}`} caption="Enrolled" />
      </View>
      <View style={[styles.statsRow, { marginTop: 10 }]}>
        <StatTile label="Classes" value={`${classes.length}`} caption="Configured" />
        <StatTile label="Subjects" value={`${subjectCount}`} caption="Offered" />
      </View>

      <View style={styles.section}>
        <SectionTitle>Staff accounts</SectionTitle>
        <Card style={styles.list}>
          {staff.map((member, i) => (
            <View key={member.id} style={[styles.row, i > 0 && styles.rowDivider]}>
              <Avatar name={member.name} size={40} tone={member.role === "admin" ? colors.clay : colors.indigo} />
              <View style={styles.rowBody}>
                <Text style={styles.rowName}>{member.name}</Text>
                <Text style={styles.rowMeta}>{member.email}</Text>
              </View>
              <Pill label={roleLabels[member.role] ?? member.role} tone={roleTones[member.role] ?? "neutral"} />
            </View>
          ))}
        </Card>
      </View>

      <View style={styles.section}>
        <SectionTitle>Classes</SectionTitle>
        <Card style={styles.list}>
          {classes.map((schoolClass, i) => (
            <View key={schoolClass._id} style={[styles.row, i > 0 && styles.rowDivider]}>
              <View style={styles.classMark}>
                <Ionicons name="layers-outline" size={18} color={colors.indigo} />
              </View>
              <View style={styles.rowBody}>
                <Text style={styles.rowName}>
                  {schoolClass.name} {schoolClass.arm}
                </Text>
                <Text style={styles.rowMeta}>{sectionLabels[schoolClass.section] ?? schoolClass.section}</Text>
              </View>
            </View>
          ))}
        </Card>
      </View>

      <Text style={styles.foot}>
        {live
          ? "Live school data from your Convex deployment."
          : "Sample data. Set EXPO_PUBLIC_CONVEX_URL to load live school setup."}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 18, paddingBottom: 32 },
  titleRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14 },
  eyebrow: { fontFamily: fonts.medium, fontSize: 12, color: colors.clay, letterSpacing: 0.4, textTransform: "uppercase" },
  title: { fontFamily: fonts.displayBold, fontSize: 26, color: colors.ink, marginTop: 2 },
  profile: { gap: 12 },
  profileHead: { flexDirection: "row", alignItems: "center", gap: 12 },
  profileMark: { width: 44, height: 44, borderRadius: 14, backgroundColor: "#e6e3f2", alignItems: "center", justifyContent: "center" },
  schoolName: { fontFamily: fonts.semibold, fontSize: 16, color: colors.ink },
  motto: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkSoft, marginTop: 2 },
  address: { fontFamily: fonts.regular, fontSize: 13, color: colors.inkSoft },
  weights: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  statsRow: { flexDirection: "row", gap: 10, marginTop: 14 },
  section: { marginTop: 22 },
  list: { padding: 0 },
  row: { flexDirection: "row", alignItems: "center", gap: 12, padding: 14 },
  rowDivider: { borderTopWidth: 1, borderTopColor: colors.line },
  rowBody: { flex: 1 },
  rowName: { fontFamily: fonts.semibold, fontSize: 14, color: colors.ink },
  rowMeta: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkSoft, marginTop: 1 },
  classMark: { width: 40, height: 40, borderRadius: 12, backgroundColor: "#e6e3f2", alignItems: "center", justifyContent: "center" },
  foot: { fontFamily: fonts.regular, fontSize: 11, color: colors.inkSoft, marginTop: 20, textAlign: "center" },
});
