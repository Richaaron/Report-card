export type Student = {
  id: string;
  admissionNumber: string;
  firstName: string;
  lastName: string;
  className: string;
  gender: "Female" | "Male";
  average: number;
  status: "Active" | "Pending";
};

export const students: Student[] = [
  { id: "1", admissionNumber: "NGA/24/001", firstName: "Adaeze", lastName: "Okafor", className: "Primary 5 A", gender: "Female", average: 86.4, status: "Active" },
  { id: "2", admissionNumber: "NGA/24/002", firstName: "Chinedu", lastName: "Eze", className: "Primary 5 A", gender: "Male", average: 78.2, status: "Active" },
  { id: "3", admissionNumber: "NGA/24/003", firstName: "Fatima", lastName: "Abubakar", className: "Primary 5 A", gender: "Female", average: 91.6, status: "Active" },
  { id: "4", admissionNumber: "NGA/24/004", firstName: "Tunde", lastName: "Adebayo", className: "Primary 5 A", gender: "Male", average: 68.9, status: "Active" },
  { id: "5", admissionNumber: "NGA/24/005", firstName: "Ngozi", lastName: "Ibrahim", className: "Primary 5 A", gender: "Female", average: 82.3, status: "Pending" },
];

export const subjects = [
  "English Studies",
  "Mathematics",
  "Yoruba",
  "Basic Science & Technology",
  "Physical & Health Education (PHE)",
  "CRS",
  "Nigerian History",
  "Social & Citizenship Studies",
  "Cultural & Creative Arts (CCA)",
  "Basic Digital Literacy",
  "Pre-Vocational Studies",
];

export const navItems = [
  { to: "/dashboard", title: "Overview", icon: "LayoutDashboard" },
  { to: "/students", title: "Students", icon: "UsersRound" },
  { to: "/score-entry", title: "Score entry", icon: "ClipboardList" },
  { to: "/broadsheet", title: "Broadsheet", icon: "Table2" },
  { to: "/reports", title: "Report cards", icon: "FileText" },
  { to: "/settings", title: "School setup", icon: "Settings2" },
];
