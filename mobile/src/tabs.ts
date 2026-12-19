import type { ComponentProps } from "react";
import type { Ionicons } from "@expo/vector-icons";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

export type TabKey = "overview" | "students" | "scores" | "broadsheet" | "reports" | "more";

export const tabs: { key: TabKey; label: string; icon: IoniconName }[] = [
  { key: "overview", label: "Overview", icon: "grid-outline" },
  { key: "students", label: "Students", icon: "people-outline" },
  { key: "scores", label: "Scores", icon: "create-outline" },
  { key: "broadsheet", label: "Sheet", icon: "stats-chart-outline" },
  { key: "reports", label: "Reports", icon: "document-text-outline" },
  { key: "more", label: "More", icon: "ellipsis-horizontal-outline" },
];
