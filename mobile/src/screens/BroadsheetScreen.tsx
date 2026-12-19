import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Card } from "../ui";
import { colors, fonts, radius } from "../theme";
import { positions, students, studentAverage, subjectTotal, subjects } from "../data";

const shortLabels = ["ENG", "MTH", "YOR", "BST", "PHE", "CRS", "HIS", "SOC", "CCA", "DIG", "PVS"];
const COL = 56;
const NAME_COL = 148;

export default function BroadsheetScreen() {
  const rank = positions();
  return (
    <View style={styles.wrap}>
      <Text style={styles.eyebrow}>Whole class</Text>
      <Text style={styles.title}>Broadsheet</Text>
      <Text style={styles.subtitle}>Swipe sideways to see every subject column.</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tableWrap}>
        <View style={styles.table}>
          <View style={[styles.row, styles.headRow]}>
            <Text style={[styles.headCell, styles.nameCell]}>Student</Text>
            {subjects.map((s, i) => (
              <Text key={s} style={[styles.headCell, styles.col]}>{shortLabels[i]}</Text>
            ))}
            <Text style={[styles.headCell, styles.col]}>AVG</Text>
          </View>

          {students.map((s, ri) => (
            <View key={s.id} style={[styles.row, ri % 2 === 1 && styles.rowAlt]}>
              <View style={[styles.nameCell, styles.nameWrap]}>
                <Text style={styles.nameText} numberOfLines={1}>{s.firstName} {s.lastName}</Text>
                <Text style={styles.posText}>Pos. {rank[s.id]} of {students.length}</Text>
              </View>
              {subjects.map((_, i) => {
                const t = subjectTotal(s.id, i);
                return (
                  <Text key={i} style={[styles.col, styles.cell, t < 50 && styles.cellLow]}>{t}</Text>
                );
              })}
              <Text style={[styles.col, styles.cell, styles.avgCell]}>{studentAverage(s.id).toFixed(0)}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <Card style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.clay }]} />
          <Text style={styles.legendText}>Below 50 needs support</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.green }]} />
          <Text style={styles.legendText}>AVG = term average</Text>
        </View>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingTop: 18 },
  eyebrow: { fontFamily: fonts.medium, fontSize: 12, color: colors.clay, letterSpacing: 0.4, textTransform: "uppercase", paddingHorizontal: 18 },
  title: { fontFamily: fonts.displayBold, fontSize: 26, color: colors.ink, marginTop: 4, paddingHorizontal: 18 },
  subtitle: { fontFamily: fonts.regular, fontSize: 13, color: colors.inkSoft, marginTop: 2, paddingHorizontal: 18, marginBottom: 10 },
  tableWrap: { flexGrow: 0 },
  table: { borderWidth: 1, borderColor: colors.line, borderRadius: radius.md, overflow: "hidden", marginHorizontal: 18, backgroundColor: colors.surface },
  row: { flexDirection: "row", alignItems: "center" },
  rowAlt: { backgroundColor: colors.surfaceAlt },
  headRow: { backgroundColor: colors.indigo },
  headCell: { fontFamily: fonts.semibold, fontSize: 11, color: colors.surface, textAlign: "center", paddingVertical: 12 },
  nameCell: { width: NAME_COL, textAlign: "left", paddingLeft: 14 },
  nameWrap: { paddingVertical: 10 },
  nameText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.ink },
  posText: { fontFamily: fonts.regular, fontSize: 11, color: colors.inkSoft },
  col: { width: COL, textAlign: "center" },
  cell: { fontFamily: fonts.medium, fontSize: 13, color: colors.ink, paddingVertical: 14 },
  cellLow: { color: colors.clay, fontFamily: fonts.bold },
  avgCell: { fontFamily: fonts.display, color: colors.indigo, fontSize: 15 },
  legend: { margin: 18, gap: 8 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontFamily: fonts.regular, fontSize: 12, color: colors.inkSoft },
});
