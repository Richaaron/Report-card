import { useEffect, useState, type ReactNode } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useSignInWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import {
  ArrowDownToLine, ArrowRight, Bell, BookOpenCheck, Check, ChevronDown, ChevronLeft,
  ChevronRight, CircleHelp, ClipboardCheck, ClipboardList, FileSpreadsheet, FileText,
  GraduationCap, LayoutDashboard, Menu, MoreHorizontal, Plus, Printer, Search,
  Settings2, ShieldCheck, Sparkles, Table2, Upload, UsersRound, X,
} from "lucide-react";
import { navItems, students as initialStudents, subjects, type Student } from "./data";
import { api } from "../convex/_generated/api";
import type { Id } from "../convex/_generated/dataModel";

const iconMap = { LayoutDashboard, UsersRound, ClipboardList, Table2, FileText, Settings2 };
const demoScores = [
  [17, 18, 53], [16, 15, 44], [19, 20, 58], [14, 14, 40], [18, 17, 49],
];
const basicGrade = (total: number) => total >= 80 ? "A" : total >= 70 ? "B" : total >= 60 ? "C" : total >= 50 ? "D" : total >= 40 ? "E" : "F";
const gradeRemark = (total: number) => total >= 80 ? "Excellent" : total >= 70 ? "Very Good" : total >= 60 ? "Good" : total >= 50 ? "Pass" : "Needs support";

type CurrentUser = {
  id: Id<"users">;
  name: string;
  email: string;
  role: "admin" | "subject_teacher" | "form_teacher" | "parent";
  teacherRoles?: ("form_teacher" | "subject_teacher")[];
  isActive: boolean;
};

function Shell({ children, user }: { children: ReactNode; user: CurrentUser | null }) {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isAdmin = user?.role === "admin";
  const visibleNav = navItems.filter((item) => item.to !== "/settings" || isAdmin)
    .filter((item) => item.to !== "/score-entry" || isAdmin)
    .filter((item) => item.to !== "/students" || isAdmin)
    .filter((item) => item.to !== "/reports" || isAdmin);
  const isFormTeacher = user?.teacherRoles?.includes("form_teacher") || user?.role === "form_teacher";
  const isSubjectTeacher = user?.teacherRoles?.includes("subject_teacher") || user?.role === "subject_teacher";
  const roleLabel = isAdmin ? "Administrator"
    : isFormTeacher && isSubjectTeacher ? "Form & subject teacher"
      : isFormTeacher ? "Form teacher" : isSubjectTeacher ? "Subject teacher" : "Preview";
  return (
    <div className="app-shell">
      {sidebarOpen && <button className="mobile-backdrop" onClick={() => setSidebarOpen(false)} aria-label="Close navigation" />}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><BookOpenCheck size={19} /></div>
          <div><strong>ClassLedger</strong><span>School management</span></div>
          <button className="icon-btn sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Close menu"><X size={18} /></button>
        </div>
        <div className="school-switch">
          <div className="school-avatar">G</div>
          <div className="school-name"><strong>Greenfield Academy</strong><span>Lagos, Nigeria</span></div>
          <ChevronDown size={16} className="muted" />
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav className="navigation">
          {visibleNav.map((item) => {
            const Icon = iconMap[item.icon as keyof typeof iconMap];
            const active = location.pathname === item.to || (item.to === "/dashboard" && location.pathname === "/");
            return <Link key={item.to} to={item.to} className={`nav-link ${active ? "active" : ""}`} onClick={() => setSidebarOpen(false)}>
              <Icon size={18} strokeWidth={active ? 2.2 : 1.8} /><span>{item.title}</span>
              {item.to === "/score-entry" && <span className="nav-badge">3</span>}
            </Link>;
          })}
        </nav>
        <div className="nav-caption second-caption">SYSTEM</div>
        {isAdmin && <Link className="nav-link" to="/settings"><CircleHelp size={18} /><span>Help & support</span></Link>}
        <div className="sidebar-bottom">
          {isAdmin && <div className="plan-card"><div className="plan-icon"><Sparkles size={16} /></div><strong>Ready for a new term?</strong><p>Set up your session and get your school ready.</p><Link to="/settings">Complete setup <ArrowRight size={14} /></Link></div>}
          <button className="profile-button">
            <div className="profile-avatar">AO</div>
            <span className="profile-info"><strong>{user?.name ?? "School staff"}</strong><small>{roleLabel}</small></span>
            <MoreHorizontal size={19} />
          </button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">
            <button className="icon-btn mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu size={19} /></button>
            <span>Workspace</span><ChevronRight size={14} />            <strong>{visibleNav.find((item) => item.to === location.pathname)?.title ?? "Overview"}</strong>
          </div>
          <div className="top-actions">
            <span className="preview-tag">{roleLabel.toUpperCase()}</span>
            <button className="icon-btn notification-btn" aria-label="Notifications"><Bell size={18} /><i /></button>
            <div className="top-avatar">AO</div>
          </div>
        </header>
        <div className="page-content">{children}</div>
      </main>
    </div>
  );
}

function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description: string; action?: ReactNode }) {
  return <div className="page-heading"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

function Dashboard() {
  const avg = Math.round(initialStudents.reduce((sum, student) => sum + student.average, 0) / initialStudents.length);
  return <>
    <PageHeading eyebrow="MONDAY, 12 MAY 2025" title="Good morning, Amara" description="Here’s what’s happening at Greenfield Academy today." action={<button className="btn btn-primary"><Plus size={16} /> Quick action <ChevronDown size={15} /></button>} />
    <div className="term-banner">
      <div className="term-icon"><GraduationCap size={21} /></div>
      <div className="term-copy"><strong>2025/2026 academic session</strong><span>Second Term <i className="dot" /> 8 weeks remaining</span></div>
      <div className="term-state"><span className="status-dot" /> In progress</div><Link to="/settings">Manage session <ArrowRight size={14} /></Link>
    </div>
    <section className="stats-grid">
      <StatCard label="Total students" value="428" note="+12 this term" noteKind="positive" icon={<UsersRound size={18} />} iconColor="green" />
      <StatCard label="Classes" value="18" note="Across 6 sections" icon={<GraduationCap size={18} />} iconColor="blue" />
      <StatCard label="Results entered" value="76%" note="12 of 18 classes" noteKind="positive" icon={<ClipboardCheck size={18} />} iconColor="amber" />
      <StatCard label="School average" value={`${avg}%`} note="↑ 2.4% from last term" noteKind="positive" icon={<Sparkles size={18} />} iconColor="purple" />
    </section>
    <div className="dashboard-grid">
      <section className="panel performance-panel">
        <div className="panel-heading"><div><h2>Results overview</h2><p>Class performance across the current term</p></div><button className="select-control">All sections <ChevronDown size={14} /></button></div>
        <div className="chart-area">
          <div className="chart-y-labels"><span>100</span><span>75</span><span>50</span><span>25</span><span>0</span></div>
          <div className="chart-plot">
            {[["Pre-Nursery", 68], ["Nursery", 76], ["Primary", 84], ["JSS", 72], ["SSS", 79]].map(([label, height]) =>
              <div className="chart-column" key={label as string}><div className="chart-bars"><span className="bar bar-muted" style={{ height: `${Number(height) - 13}%` }} /><span className="bar" style={{ height: `${height}%` }} /></div><span className="chart-label">{label}</span></div>,
            )}
          </div>
        </div>
        <div className="chart-legend"><span><i className="legend-dot green-dot" /> Current term</span><span><i className="legend-dot pale-dot" /> Previous term</span></div>
      </section>
      <section className="panel activity-panel">
        <div className="panel-heading"><div><h2>Needs your attention</h2><p>Items waiting for review</p></div><button className="plain-link">View all <ArrowRight size={14} /></button></div>
        <div className="attention-list">
          <Attention icon={<ClipboardList size={17} />} color="peach" title="Scores awaiting approval" detail="Primary 5 A · Mathematics" time="2 hours ago" />
          <Attention icon={<FileText size={17} />} color="lavender" title="Report cards to complete" detail="JSS 2 B · 24 students" time="Yesterday" />
          <Attention icon={<UsersRound size={17} />} color="mint" title="New student registration" detail="Pending student records" time="2 days ago" />
        </div>
        <div className="attention-footer"><ShieldCheck size={16} /><span>All student information is safely stored.</span></div>
      </section>
    </div>
    <section className="panel class-panel">
      <div className="panel-heading"><div><h2>Class progress</h2><p>How each class is tracking this term</p></div><Link to="/broadsheet" className="plain-link">View broadsheet <ArrowRight size={14} /></Link></div>
      <div className="table-scroll"><table className="data-table"><thead><tr><th>CLASS</th><th>FORM TEACHER</th><th>STUDENTS</th><th>RESULTS</th><th>CLASS AVG.</th><th>STATUS</th><th /></tr></thead><tbody>
        {[
          ["Primary 5 A", "Amara Okonkwo", "28", 92, "78.4%", "Ready"],
          ["JSS 2 B", "Daniel Eze", "24", 68, "—", "In progress"],
          ["Primary 3 A", "Grace Bello", "31", 100, "81.2%", "Ready"],
          ["SSS 1 Science", "Tunde Akin", "19", 42, "—", "In progress"],
        ].map((row) => <tr key={row[0] as string}><td><strong>{row[0]}</strong></td><td>{row[1]}</td><td>{row[2]}</td><td><div className="progress-cell"><div className="progress-track"><span style={{ width: `${row[3]}%` }} /></div><small>{row[3]}%</small></div></td><td>{row[4]}</td><td><span className={`pill ${row[5] === "Ready" ? "pill-green" : "pill-gray"}`}><i />{row[5]}</span></td><td><button className="icon-btn tiny"><MoreHorizontal size={17} /></button></td></tr>)}
      </tbody></table></div>
    </section>
  </>;
}

function StatCard({ label, value, note, noteKind, icon, iconColor }: { label: string; value: string; note: string; noteKind?: "positive"; icon: ReactNode; iconColor: string }) {
  return <div className="stat-card"><div className={`stat-icon ${iconColor}`}>{icon}</div><span className="stat-label">{label}</span><div className="stat-value">{value}</div><div className={`stat-note ${noteKind ?? ""}`}>{note}</div></div>;
}

function Attention({ icon, color, title, detail, time }: { icon: ReactNode; color: string; title: string; detail: string; time: string }) {
  return <div className="attention-item"><div className={`attention-icon ${color}`}>{icon}</div><div className="attention-copy"><strong>{title}</strong><span>{detail}</span></div><small>{time}</small></div>;
}

function StudentsPage({ rows, setRows }: { rows: Student[]; setRows: (rows: Student[]) => void }) {
  const [search, setSearch] = useState("");
  const [section, setSection] = useState("All classes");
  const filtered = rows.filter((student) => {
    const matchesText = `${student.firstName} ${student.lastName} ${student.admissionNumber}`.toLowerCase().includes(search.toLowerCase());
    const matchesSection = section === "All classes" || student.className.toLowerCase().startsWith(section.toLowerCase());
    return matchesText && matchesSection;
  });
  const table = useReactTable({
    data: filtered,
    columns: [{ accessorKey: "admissionNumber" }],
    getCoreRowModel: getCoreRowModel(),
  });
  function importFile(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const XLSX = await import("@e965/xlsx");
        const workbook = XLSX.read(reader.result, { type: "array" });
        const data = XLSX.utils.sheet_to_json<Record<string, string>>(workbook.Sheets[workbook.SheetNames[0]]);
        const incoming = data.map((item, index) => ({
          id: `${Date.now()}-${index}`,
          admissionNumber: String(item["Admission Number"] ?? "").trim(),
          firstName: String(item["First Name"] ?? "").trim(),
          lastName: String(item["Last Name"] ?? "").trim(),
          className: String(item["Class"] ?? "Primary 5 A").trim(),
          gender: (String(item["Gender"] ?? "Female").toLowerCase() === "male" ? "Male" : "Female") as Student["gender"],
          average: 0,
          status: "Active" as const,
        })).filter((student) => student.admissionNumber && student.firstName && student.lastName);
        if (!incoming.length) throw new Error("No valid student records found. Check the template headings.");
        setRows([...rows, ...incoming]);
        window.alert(`${incoming.length} student records imported.`);
      } catch (error) {
        window.alert(error instanceof Error ? error.message : "The workbook could not be read.");
      }
    };
    reader.readAsArrayBuffer(file);
  }
  async function downloadTemplate() {
    const XLSX = await import("@e965/xlsx");
    const sheet = XLSX.utils.aoa_to_sheet([["Admission Number", "First Name", "Last Name", "Gender", "Class"], ["NGA/26/001", "Amina", "Bello", "Female", "Primary 1 A"]]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, "Students");
    XLSX.writeFile(workbook, "student-import-template.xlsx");
  }
  return <>
    <PageHeading eyebrow="PEOPLE" title="Students" description="Manage student records, class placements and subject registrations." action={<button className="btn btn-primary" onClick={() => setRows([...rows, { id: `${Date.now()}`, admissionNumber: `NGA/26/${String(rows.length + 1).padStart(3, "0")}`, firstName: "New", lastName: "Student", className: "Primary 5 A", gender: "Female", average: 0, status: "Active" }])}><Plus size={16} /> Add student</button>} />
    <div className="page-tools">
      <label className="search-box"><Search size={16} /><input placeholder="Search students…" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
      <select className="filter-select" value={section} onChange={(event) => setSection(event.target.value)}><option>All classes</option><option>Primary</option><option>JSS</option><option>SSS</option></select>
      <button className="btn btn-secondary" onClick={downloadTemplate}><ArrowDownToLine size={15} /> Template</button>
      <label className="btn btn-secondary file-label"><Upload size={15} /> Import Excel<input type="file" accept=".xlsx,.xls,.csv" onChange={(event) => importFile(event.target.files?.[0])} /></label>
    </div>
    <section className="panel table-panel">
      <div className="table-meta"><span><strong>{filtered.length}</strong> students</span><span>2025/2026 <i className="dot" /> Primary 5 A</span></div>
      <div className="table-scroll"><table className="data-table"><thead><tr><th><input type="checkbox" aria-label="Select all students" /></th><th>STUDENT</th><th>ADMISSION NO.</th><th>CLASS</th><th>GENDER</th><th>TERM AVG.</th><th>STATUS</th><th /></tr></thead><tbody>
        {table.getRowModel().rows.map(({ original: student }) => <tr key={student.id}><td><input type="checkbox" aria-label={`Select ${student.firstName} ${student.lastName}`} /></td><td><div className="person-cell"><div className={`person-avatar avatar-${Number(student.id.replace(/\D/g, "").slice(-1)) % 5}`}>{student.firstName.slice(0, 1)}{student.lastName.slice(0, 1)}</div><strong>{student.firstName} {student.lastName}</strong></div></td><td className="mono">{student.admissionNumber}</td><td>{student.className}</td><td>{student.gender}</td><td>{student.average ? `${student.average}%` : "—"}</td><td><span className={`pill ${student.status === "Active" ? "pill-green" : "pill-amber"}`}><i />{student.status}</span></td><td><button className="icon-btn tiny"><MoreHorizontal size={17} /></button></td></tr>)}
      </tbody></table></div>
      <div className="table-pagination"><span>Showing <strong>1–{filtered.length}</strong> of <strong>{filtered.length}</strong></span><div><button className="icon-btn tiny" disabled><ChevronLeft size={16} /></button><button className="page-number">1</button><button className="icon-btn tiny" disabled><ChevronRight size={16} /></button></div></div>
    </section>
    <div className="info-note"><ShieldCheck size={16} /><span>Subject registration is checked against the revised NERDC curriculum before it can be saved.</span><Link to="/settings">View curriculum rules <ArrowRight size={14} /></Link></div>
  </>;
}

function ConnectedStudentsPage() {
  const data = useQuery(api.setup.getAdminSetupData);
  const createStudent = useMutation(api.studentManagement.createStudent);
  const [admissionNumber, setAdmissionNumber] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gender, setGender] = useState<"female" | "male">("female");
  const [classId, setClassId] = useState("");
  const [portalId, setPortalId] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!classId) return;
    setPending(true);
    setPortalId("");
    setMessage("");
    try {
      const schoolClass = data?.classes.find((item) => item._id === classId);
      const result = await createStudent({
        admissionNumber,
        firstName,
        lastName,
        gender,
        currentClassId: classId as Id<"classes">,
        sssTrack: schoolClass?.section === "sss" ? schoolClass.sssTrack : undefined,
      });
      setPortalId(result.portalId);
      setMessage("Student added. Copy the portal ID now; the raw ID is never stored or shown again.");
      setAdmissionNumber("");
      setFirstName("");
      setLastName("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not add student.");
    } finally {
      setPending(false);
    }
  }
  return <>
    <PageHeading eyebrow="PEOPLE" title="Students" description="Create student records and issue secure student portal IDs." />
    <section className="panel settings-panel"><h2>Add student</h2><form className="settings-form" onSubmit={submit}>
      <label>Admission number<input required value={admissionNumber} onChange={(event) => setAdmissionNumber(event.target.value)} /></label>
      <label>First name<input required value={firstName} onChange={(event) => setFirstName(event.target.value)} /></label>
      <label>Last name<input required value={lastName} onChange={(event) => setLastName(event.target.value)} /></label>
      <label>Gender<select value={gender} onChange={(event) => setGender(event.target.value as typeof gender)}><option value="female">Female</option><option value="male">Male</option></select></label>
      <label>Class<select required value={classId} onChange={(event) => setClassId(event.target.value)}><option value="">Select class</option>{data?.classes.map((schoolClass) => <option key={schoolClass._id} value={schoolClass._id}>{schoolClass.name} {schoolClass.arm}</option>)}</select></label>
      <button className="btn btn-primary" disabled={pending || !data?.classes.length}>{pending ? "Creating…" : "Create student"}</button>
    </form>{portalId && <div className="settings-callout" role="status"><ShieldCheck size={17} /><span>Student portal ID: <strong>{portalId}</strong></span></div>}{message && <p role="status">{message}</p>}</section>
    {data && <section className="panel table-panel"><div className="panel-heading"><h2>Student records</h2></div><div className="table-scroll"><table className="data-table"><thead><tr><th>STUDENT</th><th>ADMISSION NO.</th></tr></thead><tbody>{data.students.map((student) => <tr key={student.id}><td>{student.name}</td><td>{student.admissionNumber}</td></tr>)}</tbody></table></div></section>}
  </>;
}

type EditableScoreRow = {
  id: Id<"students">;
  name: string;
  admissionNumber: string;
  ca1: number;
  ca2: number;
  exam: number;
  milestone?: "Emerging" | "Developing" | "Achieved";
  status: "draft" | "submitted" | "approved";
};

function ConnectedScoreEntry() {
  const options = useQuery(api.setup.getScoreEntryOptions, {});
  const saveScore = useMutation(api.results.saveScore);
  const saveMilestone = useMutation(api.results.saveMilestone);
  const submitResults = useMutation(api.results.submitSubjectResults);
  const [classId, setClassId] = useState("");
  const [termId, setTermId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [rows, setRows] = useState<EditableScoreRow[]>([]);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const classOptions = options?.classes ?? [];
  const selectedClass = classOptions.find((item) => item._id === classId);
  const terms = options?.terms ?? [];
  const selectedTerm = terms.find((item) => item._id === termId);
  const availableSubjects = options?.subjects.filter((item) => item.section === selectedClass?.section) ?? [];
  const selectedSubject = availableSubjects.find((item) => item._id === subjectId);
  const entry = useQuery(api.results.getScoreEntryRows, classId && termId && subjectId
    ? { classId: classId as Id<"classes">, termId: termId as Id<"terms">, subjectId: subjectId as Id<"subjects"> }
    : "skip");
  const earlyYears = selectedClass?.section === "pre_nursery" || selectedClass?.section === "nursery";

  useEffect(() => {
    if (!options) return;
    if (!classId && options.classes[0]) setClassId(options.classes[0]._id);
    if (!termId && options.terms.find((term) => term.isCurrent)) setTermId(options.terms.find((term) => term.isCurrent)!._id);
    else if (!termId && options.terms[0]) setTermId(options.terms[0]._id);
  }, [options, classId, termId]);
  useEffect(() => {
    if (availableSubjects.length && !availableSubjects.some((subject) => subject._id === subjectId)) setSubjectId(availableSubjects[0]._id);
  }, [availableSubjects, subjectId]);
  useEffect(() => {
    if (entry) setRows(entry.students);
    else setRows([]);
  }, [entry]);

  function updateRow(index: number, patch: Partial<EditableScoreRow>) {
    setRows((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, ...patch } : row));
  }
  async function saveAll(submit: boolean) {
    if (!selectedClass || !selectedTerm || !selectedSubject) return;
    setPending(true);
    setMessage("");
    try {
      for (const row of rows) {
        if (row.status !== "draft") continue;
        if (earlyYears) {
          await saveMilestone({
            studentId: row.id,
            classId: selectedClass._id,
            subjectId: selectedSubject._id,
            termId: selectedTerm._id,
            sessionId: selectedTerm.sessionId,
            eccdeMilestone: row.milestone ?? "Emerging",
          });
        } else {
          await saveScore({
            studentId: row.id,
            classId: selectedClass._id,
            subjectId: selectedSubject._id,
            termId: selectedTerm._id,
            sessionId: selectedTerm.sessionId,
            ca1: row.ca1,
            ca2: row.ca2,
            exam: row.exam,
          });
        }
      }
      if (submit) await submitResults({ classId: selectedClass._id, subjectId: selectedSubject._id, termId: selectedTerm._id });
      setMessage(submit ? "Subject results submitted for approval." : "Draft scores saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save scores.");
    } finally {
      setPending(false);
    }
  }

  return <>
    <PageHeading eyebrow="ASSESSMENT" title="Score entry" description="Enter scores across all registered class subjects." />
    <div className="score-selectors">
      <div className="selector-group"><label>Class</label><select className="select-control" value={classId} onChange={(event) => { setClassId(event.target.value); setSubjectId(""); }}><option value="">Select class</option>{classOptions.map((item) => <option key={item._id} value={item._id}>{item.name} {item.arm}</option>)}</select></div>
      <div className="selector-group"><label>Session & term</label><select className="select-control" value={termId} onChange={(event) => setTermId(event.target.value)}><option value="">Select term</option>{terms.map((item) => <option key={item._id} value={item._id}>{options?.sessions.find((session) => session._id === item.sessionId)?.name} · {item.name}</option>)}</select></div>
      <div className="selector-group"><label>Subject</label><select className="select-control" value={subjectId} onChange={(event) => setSubjectId(event.target.value)}><option value="">Select subject</option>{availableSubjects.map((item) => <option key={item._id} value={item._id}>{item.name}</option>)}</select></div>
    </div>
    {selectedSubject && <div className="score-context"><div><div className="subject-icon"><BookOpenCheck size={18} /></div><div><strong>{selectedSubject.name}</strong><span>{selectedClass?.name} {selectedClass?.arm} · {rows.length} registered students</span></div></div><span className="pill pill-gray"><i />{selectedTerm?.isPublished ? "Published" : "Draft"}</span></div>}
    {entry && rows.length === 0 && <section className="panel"><p>No students are registered for this subject in this class and session.</p></section>}
    {rows.length > 0 && <section className="panel score-panel"><div className="score-table-wrap"><table className="data-table score-table"><thead><tr><th>STUDENT</th>{earlyYears ? <th>LEARNING MILESTONE</th> : <><th>CA 1 <small>/ {options?.settings?.ca1Max ?? 20}</small></th><th>CA 2 <small>/ {options?.settings?.ca2Max ?? 20}</small></th><th>EXAM <small>/ {options?.settings?.examMax ?? 60}</small></th><th>TOTAL</th></>}<th>STATUS</th></tr></thead><tbody>
      {rows.map((row, index) => <tr key={row.id}><td><div className="person-cell"><div className={`person-avatar avatar-${index % 5}`}>{row.name.split(" ").map((word) => word[0]).join("")}</div><div><strong>{row.name}</strong><small>{row.admissionNumber}</small></div></div></td>
        {earlyYears ? <td><select className="select-control" disabled={selectedTerm?.isPublished || row.status !== "draft"} value={row.milestone ?? "Emerging"} onChange={(event) => updateRow(index, { milestone: event.target.value as EditableScoreRow["milestone"] })}><option>Emerging</option><option>Developing</option><option>Achieved</option></select></td> : <>
          {(["ca1", "ca2", "exam"] as const).map((field) => <td key={field}><input className="score-input" type="number" min="0" max={field === "ca1" ? options?.settings?.ca1Max ?? 20 : field === "ca2" ? options?.settings?.ca2Max ?? 20 : options?.settings?.examMax ?? 60} value={row[field] || ""} disabled={selectedTerm?.isPublished || row.status !== "draft"} onChange={(event) => updateRow(index, { [field]: Number(event.target.value) })} /></td>)}
          <td><strong>{row.ca1 + row.ca2 + row.exam}</strong></td>
        </>}
        <td>{row.status}</td></tr>)}
      </tbody></table></div></section>}
    <div className="score-footer"><span role="status">{message}</span><div><button className="btn btn-secondary" onClick={() => void saveAll(false)} disabled={pending || !rows.length || selectedTerm?.isPublished}>{pending ? "Saving…" : "Save draft"}</button><button className="btn btn-primary" onClick={() => void saveAll(true)} disabled={pending || !rows.length || selectedTerm?.isPublished}><ClipboardCheck size={16} />Submit subject results</button></div></div>
  </>;
}

function Broadsheet({ isAdmin }: { isAdmin: boolean }) {
  const rows = initialStudents.slice(0, 5).map((student, studentIndex) => {
    const marks = subjects.slice(0, 6).map((_, index) => (demoScores[studentIndex][index % 3] + (index * 4)) % 100);
    return { student, marks, average: Math.round(marks.reduce((sum, value) => sum + value, 0) / marks.length) };
  }).sort((a, b) => b.average - a.average);
  return <>
    <PageHeading eyebrow="CLASSROOM" title="Class broadsheet" description="A complete view of student performance across all registered subjects." action={isAdmin ? <button className="btn btn-secondary" onClick={() => window.print()}><Printer size={15} /> Print broadsheet</button> : undefined} />
    <div className="score-selectors"><div className="selector-group"><label>Class</label><button className="select-control">Primary 5 A <ChevronDown size={14} /></button></div><div className="selector-group"><label>Term</label><button className="select-control">2025/2026 · 2nd Term <ChevronDown size={14} /></button></div><div className="broadsheet-summary"><span>CLASS AVERAGE</span><strong>78.4%</strong></div></div>
    <section className="panel broadsheet-panel">
      <div className="table-scroll"><table className="data-table broadsheet-table"><thead><tr><th className="sticky-student"># / STUDENT</th>{subjects.slice(0, 6).map((subject) => <th key={subject}>{subject}</th>)}<th>AVERAGE</th><th>POSITION</th></tr></thead><tbody>
        {rows.map(({ student, marks, average }, index) => <tr key={student.id}><td className="sticky-student"><span className="rank-num">{index + 1}</span><strong>{student.firstName} {student.lastName}</strong></td>{marks.map((mark, markIndex) => <td key={markIndex}><span className={`mark ${mark >= 80 ? "mark-high" : mark < 50 ? "mark-low" : ""}`}>{mark}</span></td>)}<td><strong>{average}%</strong></td><td>{index + 1}{index === 0 ? "st" : "th"}</td></tr>)}
      </tbody><tfoot><tr><td className="sticky-student"><strong>Subject average</strong></td>{subjects.slice(0, 6).map((_, index) => <td key={index}>{Math.round(rows.reduce((sum, row) => sum + row.marks[index], 0) / rows.length)}%</td>)}<td>78.4%</td><td>—</td></tr></tfoot></table></div>
      <div className="broadsheet-legend"><span><i className="legend-dot green-dot" /> 80–100 Excellent</span><span><i className="legend-dot pale-dot" /> 50–79 Developing</span><span><i className="legend-dot red-dot" /> Below 50 Support needed</span></div>
    </section>
    <section className="panel traits-panel"><div className="panel-heading"><div><h2>Class traits & attendance</h2><p>Form teacher observations for this term</p></div><button className="plain-link">Edit observations <ArrowRight size={14} /></button></div><div className="traits-grid"><TraitGroup title="Affective" labels={["Punctuality", "Neatness", "Honesty", "Politeness", "Self-control", "Attentiveness"]} /><TraitGroup title="Psychomotor" labels={["Handwriting", "Sports", "Verbal fluency", "Musical skills", "Handling tools"]} /><div className="attendance-box"><span>CLASS ATTENDANCE</span><strong>93%</strong><small>Average attendance this term</small><div className="attendance-bar"><span /></div></div></div></section>
  </>;
}

function ConnectedBroadsheet({ isAdmin }: { isAdmin: boolean }) {
  const options = useQuery(api.setup.getBroadsheetOptions, {});
  const [classId, setClassId] = useState("");
  const [termId, setTermId] = useState("");
  const data = useQuery(api.results.classBroadsheet, classId && termId
    ? { classId: classId as Id<"classes">, termId: termId as Id<"terms"> }
    : "skip");
  useEffect(() => {
    if (!options) return;
    if (!classId && options.classes[0]) setClassId(options.classes[0]._id);
    if (!termId && options.terms.find((term) => term.isCurrent)) setTermId(options.terms.find((term) => term.isCurrent)!._id);
    else if (!termId && options.terms[0]) setTermId(options.terms[0]._id);
  }, [options, classId, termId]);
  const schoolClass = options?.classes.find((item) => item._id === classId);
  const term = options?.terms.find((item) => item._id === termId);
  const subjectsInView = data?.subjects ?? [];
  const studentsInView = data?.students ?? [];
  const totals = studentsInView.map((student) => {
    const values = student.scores.flatMap((score) => score.total === undefined ? [] : [score.total]);
    return values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
  });
  const overallAverage = totals.length ? Math.round(totals.reduce((sum, value) => sum + value, 0) / totals.length) : 0;
  return <>
    <PageHeading eyebrow="CLASSROOM" title="Class broadsheet" description="Read-only view of class results and published report summaries." action={isAdmin ? <button className="btn btn-secondary" onClick={() => window.print()}><Printer size={15} /> Print broadsheet</button> : undefined} />
    <div className="score-selectors"><div className="selector-group"><label>Class</label><select className="select-control" value={classId} onChange={(event) => setClassId(event.target.value)}><option value="">Select class</option>{options?.classes.map((item) => <option key={item._id} value={item._id}>{item.name} {item.arm}</option>)}</select></div><div className="selector-group"><label>Term</label><select className="select-control" value={termId} onChange={(event) => setTermId(event.target.value)}><option value="">Select term</option>{options?.terms.map((item) => <option key={item._id} value={item._id}>{options.sessions.find((session) => session._id === item.sessionId)?.name} · {item.name}</option>)}</select></div><div className="broadsheet-summary"><span>CLASS AVERAGE</span><strong>{overallAverage}%</strong></div></div>
    {!schoolClass || !term ? <section className="panel"><p>Select a class and term to view results.</p></section> : data && <section className="panel broadsheet-panel">
      {studentsInView.length ? <div className="table-scroll"><table className="data-table broadsheet-table"><thead><tr><th className="sticky-student"># / STUDENT</th>{subjectsInView.map((subject) => <th key={subject._id}>{subject.name}</th>)}<th>AVERAGE</th></tr></thead><tbody>
        {studentsInView.map((student, index) => {
          const studentTotals = subjectsInView.flatMap((subject) => {
            const score = student.scores.find((item) => item.subjectId === subject._id);
            return score?.total === undefined ? [] : [score.total];
          });
          const average = studentTotals.length ? Math.round(studentTotals.reduce((sum, value) => sum + value, 0) / studentTotals.length) : 0;
          return <tr key={student._id}><td className="sticky-student"><span className="rank-num">{index + 1}</span><strong>{student.firstName} {student.lastName}</strong></td>{subjectsInView.map((subject) => {
            const score = student.scores.find((item) => item.subjectId === subject._id);
            return <td key={subject._id}>{score?.total ?? score?.eccdeMilestone ?? "—"}</td>;
          })}<td><strong>{average || "—"}</strong></td></tr>;
        })}
      </tbody></table></div> : <p>No registered students or results found for this class and term.</p>}
    </section>}
  </>;
}

function TraitGroup({ title, labels }: { title: string; labels: string[] }) {
  return <div className="trait-group"><strong>{title}</strong><div className="trait-list">{labels.slice(0, 4).map((label, index) => <div key={label}><span>{label}</span><span className="rating-dots">{Array.from({ length: 5 }, (_, dot) => <i key={dot} className={dot < (index % 2 ? 4 : 5) ? "filled" : ""} />)}</span></div>)}</div></div>;
}

function ReportCards({ isAdmin }: { isAdmin: boolean }) {
  const [selected, setSelected] = useState(initialStudents[0]);
  return <>
    <PageHeading eyebrow="PUBLISHED RESULTS" title="Report cards" description="Review student performance and print term report cards." action={isAdmin ? <button className="btn btn-primary" onClick={() => window.print()}><Printer size={15} /> Print report card</button> : undefined} />
    <div className="report-toolbar"><div className="selector-group"><label>Student</label><select className="select-control" value={selected.id} onChange={(event) => setSelected(initialStudents.find((item) => item.id === event.target.value) ?? initialStudents[0])}>{initialStudents.map((student) => <option key={student.id} value={student.id}>{student.firstName} {student.lastName} · {student.admissionNumber}</option>)}</select></div><div className="selector-group"><label>Published term</label><button className="select-control">2025/2026 · 2nd Term <ChevronDown size={14} /></button></div><span className="pill pill-green"><i /> Published</span></div>
    <div className="report-print-area"><ReportCard student={selected} /></div>
  </>;
}

function ConnectedReportCards() {
  const options = useQuery(api.results.getAdminReportOptions, {});
  const [studentId, setStudentId] = useState("");
  const [termId, setTermId] = useState("");
  const report = useQuery(api.results.getAdminReportCard, studentId && termId
    ? { studentId: studentId as Id<"students">, termId: termId as Id<"terms"> }
    : "skip");
  useEffect(() => {
    if (!options) return;
    if (!studentId && options.students[0]) setStudentId(options.students[0].id);
    if (!termId && options.terms[0]) setTermId(options.terms[0]._id);
  }, [options, studentId, termId]);
  return <>
    <PageHeading eyebrow="PUBLISHED RESULTS" title="Report cards" description="Review and print published student term reports." action={<button className="btn btn-primary" onClick={() => window.print()} disabled={!report}><Printer size={15} /> Print report card</button>} />
    <div className="report-toolbar"><div className="selector-group"><label>Student</label><select className="select-control" value={studentId} onChange={(event) => setStudentId(event.target.value)}><option value="">Select student</option>{options?.students.map((student) => <option key={student.id} value={student.id}>{student.firstName} {student.lastName} · {student.admissionNumber}</option>)}</select></div><div className="selector-group"><label>Published term</label><select className="select-control" value={termId} onChange={(event) => setTermId(event.target.value)}><option value="">Select published term</option>{options?.terms.map((term) => <option key={term._id} value={term._id}>{options.sessions.find((session) => session._id === term.sessionId)?.name} · {term.name}</option>)}</select></div><span className="pill pill-green"><i /> Published reports only</span></div>
    {report ? <div className="report-print-area"><article className="report-card">
      <header className="report-header">{report.settings?.logoUrl ? <img src={report.settings.logoUrl} alt="School logo" width="70" /> : <div className="report-crest">S</div>}<div className="report-school"><h2>{report.settings?.schoolName ?? "School"}</h2><p>{report.settings?.address ?? ""}</p><p>{report.settings?.motto ?? ""}</p><strong>{report.term.name} · {report.term.session}</strong></div></header>
      <div className="report-student-details"><div><small>STUDENT NAME</small><strong>{report.student.firstName} {report.student.lastName}</strong></div><div><small>ADMISSION NO.</small><strong>{report.student.admissionNumber}</strong></div><div><small>CLASS</small><strong>{report.schoolClass ? `${report.schoolClass.name} ${report.schoolClass.arm}` : "—"}</strong></div><div><small>GENDER</small><strong>{report.student.gender}</strong></div></div>
      <div className="report-attendance"><span><strong>ATTENDANCE</strong></span><span>Days school opened <b>{report.report.daysPresent + report.report.daysAbsent}</b></span><span>Days present <b>{report.report.daysPresent}</b></span><span>Days absent <b>{report.report.daysAbsent}</b></span></div>
      <table className="report-scores"><thead><tr><th>SUBJECT</th><th>CA 1</th><th>CA 2</th><th>EXAM</th><th>TOTAL</th><th>GRADE / MILESTONE</th><th>REMARK</th></tr></thead><tbody>{report.scores.map((score) => <tr key={score._id}><td>{score.subject}</td><td>{score.ca1 ?? "—"}</td><td>{score.ca2 ?? "—"}</td><td>{score.exam ?? "—"}</td><td><strong>{score.total ?? "—"}</strong></td><td>{score.grade ?? score.eccdeMilestone ?? "—"}</td><td>{score.remark ?? "—"}</td></tr>)}</tbody><tfoot><tr><td colSpan={4}>TOTAL / TERM AVERAGE</td><td>{report.report.totalScoreObtained}</td><td colSpan={2}>{report.report.termAverage}%</td></tr></tfoot></table>
      <div className="report-comments"><div><small>FORM TEACHER’S COMMENT</small><p>{report.report.formTeacherComment ?? "—"}</p></div><div><small>PRINCIPAL’S COMMENT</small><p>{report.report.principalComment ?? "—"}</p></div></div>
      <footer className="report-signatures"><div><i /><small>FORM TEACHER</small></div><div>{report.settings?.principalSignatureUrl && <img src={report.settings.principalSignatureUrl} alt="Principal signature" height="55" />}<i /><small>PRINCIPAL</small></div></footer>
    </article></div> : <section className="panel"><p>{report === null ? "No published report exists for this student and term." : "Select a student and published term."}</p></section>}
  </>;
}

function ReportCard({ student }: { student: Student }) {
  const earned = [86, 91, 78, 82, 88, 94, 77, 89];
  const reportSubjects = subjects.slice(0, 8);
  return <article className="report-card">
    <header className="report-header"><div className="report-crest">G<span>A</span></div><div className="report-school"><h2>GREENFIELD ACADEMY</h2><p>12 Unity Crescent, Ikeja, Lagos State</p><p>Excellence through knowledge, character and service</p><strong>SECOND TERM ACADEMIC REPORT · 2025/2026</strong></div><div className="report-student-photo">{student.firstName[0]}{student.lastName[0]}</div></header>
    <div className="report-student-details"><div><small>STUDENT NAME</small><strong>{student.firstName} {student.lastName}</strong></div><div><small>ADMISSION NO.</small><strong>{student.admissionNumber}</strong></div><div><small>CLASS</small><strong>{student.className}</strong></div><div><small>GENDER</small><strong>{student.gender}</strong></div></div>
    <div className="report-attendance"><span><strong>ATTENDANCE</strong></span><span>Days school opened <b>62</b></span><span>Days present <b>58</b></span><span>Days absent <b>4</b></span><span>Next term begins <b>14 Sep 2025</b></span></div>
    <table className="report-scores"><thead><tr><th>SUBJECT</th><th>CA 1<br /><small>/20</small></th><th>CA 2<br /><small>/20</small></th><th>EXAM<br /><small>/60</small></th><th>TOTAL</th><th>GRADE</th><th>POS.</th><th>CLASS AVG.</th><th>REMARK</th></tr></thead><tbody>{reportSubjects.map((subject, index) => <tr key={subject}><td>{subject}</td><td>{15 + (index % 5)}</td><td>{15 + ((index + 1) % 5)}</td><td>{earned[index] - 30 - ((index % 4) + 1)}</td><td><strong>{earned[index]}</strong></td><td><strong>{basicGrade(earned[index])}</strong></td><td>{index === 1 ? "2nd" : "1st"}</td><td>76</td><td>{gradeRemark(earned[index])}</td></tr>)}</tbody><tfoot><tr><td colSpan={4}>TOTAL SCORE / TERM AVERAGE</td><td colSpan={2}>{earned.reduce((sum, value) => sum + value, 0)} / 100</td><td colSpan={3}>CLASS POSITION: 1st OF 28</td></tr></tfoot></table>
    <div className="report-domains"><div><h3>AFFECTIVE DEVELOPMENT</h3>{["Punctuality", "Neatness", "Honesty", "Politeness", "Self-control", "Attentiveness"].map((item, index) => <p key={item}>{item}<strong>{index === 1 ? "4 / 5" : "5 / 5"}</strong></p>)}</div><div><h3>PSYCHOMOTOR DEVELOPMENT</h3>{["Handwriting", "Sports", "Verbal fluency", "Musical skills", "Handling tools"].map((item, index) => <p key={item}>{item}<strong>{index === 3 ? "4 / 5" : "5 / 5"}</strong></p>)}</div><div className="annual-summary"><h3>ANNUAL SUMMARY</h3><p>1st Term average <strong>82.4%</strong></p><p>2nd Term average <strong>86.4%</strong></p><p>3rd Term average <strong>—</strong></p><p>Annual cumulative <strong>84.4%</strong></p><p>Promotion status <strong>Pending</strong></p></div></div>
    <div className="report-comments"><div><small>FORM TEACHER’S COMMENT</small><p>A focused and enthusiastic learner. Keep up the excellent work.</p><strong>Amara Okonkwo</strong></div><div><small>PRINCIPAL’S COMMENT</small><p>Very commendable progress this term. Continue to aim high.</p><strong>Principal</strong></div></div>
    <footer className="report-signatures"><div><span className="signature-script">A. Okonkwo</span><i /><small>FORM TEACHER’S SIGNATURE</small></div><div className="school-stamp">GREENFIELD<br />ACADEMY<br /><small>LAGOS</small></div><div><span className="signature-script">M. Adeyemi</span><i /><small>PRINCIPAL’S SIGNATURE</small></div></footer>
  </article>;
}

function SettingsPage() {
  const [activeTab, setActiveTab] = useState("School profile");
  const tabs = ["School profile", "Sessions & terms", "Grading", "Curriculum", "Staff"];
  return <>
    <PageHeading eyebrow="ADMINISTRATION" title="School setup" description="Configure school details, academic sessions, grading and curriculum." />
    <div className="settings-layout"><nav className="settings-tabs">{tabs.map((tab) => <button key={tab} onClick={() => setActiveTab(tab)} className={activeTab === tab ? "selected" : ""}>{tab === "School profile" ? <GraduationCap size={16} /> : tab === "Sessions & terms" ? <ClipboardList size={16} /> : tab === "Grading" ? <FileSpreadsheet size={16} /> : tab === "Curriculum" ? <BookOpenCheck size={16} /> : <UsersRound size={16} />}{tab}<ChevronRight size={14} /></button>)}</nav>
      <div className="settings-content">
        {activeTab === "School profile" && <SchoolProfileSettings />}
        {activeTab === "Staff" && <StaffSettings />}
        {activeTab === "Curriculum" && <CurriculumSettings />}
        {(activeTab === "Sessions & terms" || activeTab === "Grading") && <section className="panel settings-panel"><div className="panel-heading"><div><h2>{activeTab}</h2><p>Manage your school’s {activeTab.toLowerCase()}.</p></div></div><div className="settings-callout"><ShieldCheck size={17} /><span>Session creation and grading settings are administered securely by your school administrator.</span></div></section>}
      </div>
    </div>
  </>;
}

function SchoolProfileSettings() {
  const settings = useQuery(api.setup.getSchoolSettings);
  const saveSettings = useMutation(api.setup.saveSchoolSettings);
  const createUploadUrl = useMutation(api.setup.createStorageUploadUrl);
  const [schoolName, setSchoolName] = useState("");
  const [address, setAddress] = useState("");
  const [motto, setMotto] = useState("");
  const [logoStorageId, setLogoStorageId] = useState<Id<"_storage">>();
  const [signatureStorageId, setSignatureStorageId] = useState<Id<"_storage">>();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setSchoolName(settings.schoolName);
    setAddress(settings.address);
    setMotto(settings.motto ?? "");
    setLogoStorageId(settings.logoStorageId);
    setSignatureStorageId(settings.principalSignatureStorageId);
  }, [settings]);

  async function upload(file: File, kind: "logo" | "signature") {
    const url = await createUploadUrl({});
    const response = await fetch(url, { method: "POST", headers: { "Content-Type": file.type || "application/octet-stream" }, body: file });
    if (!response.ok) throw new Error(`Could not upload the ${kind}.`);
    const result: unknown = await response.json();
    if (!result || typeof result !== "object" || !("storageId" in result) || typeof result.storageId !== "string") {
      throw new Error(`The ${kind} upload did not return a storage ID.`);
    }
    if (kind === "logo") setLogoStorageId(result.storageId as Id<"_storage">);
    else setSignatureStorageId(result.storageId as Id<"_storage">);
    setMessage(`${kind === "logo" ? "Logo" : "Principal signature"} uploaded. Save changes to apply it.`);
  }

  async function save() {
    setPending(true);
    setMessage("");
    try {
      await saveSettings({
        schoolName,
        address,
        motto: motto || undefined,
        logoStorageId,
        principalSignatureStorageId: signatureStorageId,
        ca1Max: settings?.ca1Max ?? 20,
        ca2Max: settings?.ca2Max ?? 20,
        examMax: settings?.examMax ?? 60,
        basicGradingScale: settings?.basicGradingScale ?? [
          { min: 80, grade: "A", remark: "Excellent" }, { min: 70, grade: "B", remark: "Very Good" },
          { min: 60, grade: "C", remark: "Good" }, { min: 50, grade: "D", remark: "Pass" },
          { min: 40, grade: "E", remark: "Needs support" }, { min: 0, grade: "F", remark: "Needs support" },
        ],
        sssGradingScale: settings?.sssGradingScale ?? [
          { min: 75, grade: "A1", remark: "Excellent" }, { min: 70, grade: "B2", remark: "Very Good" },
          { min: 65, grade: "B3", remark: "Good" }, { min: 60, grade: "C4", remark: "Credit" },
          { min: 55, grade: "C5", remark: "Credit" }, { min: 50, grade: "C6", remark: "Credit" },
          { min: 45, grade: "D7", remark: "Pass" }, { min: 40, grade: "E8", remark: "Pass" },
          { min: 0, grade: "F9", remark: "Fail" },
        ],
      });
      setMessage("School profile saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save school settings.");
    } finally {
      setPending(false);
    }
  }

  return <section className="panel settings-panel">
    <div className="panel-heading"><div><h2>School profile</h2><p>These details appear on school communications and report cards.</p></div></div>
    <div className="settings-form">
      <label>School name<input required value={schoolName} onChange={(event) => setSchoolName(event.target.value)} placeholder="School name" /></label>
      <label>School address<input required value={address} onChange={(event) => setAddress(event.target.value)} placeholder="School address" /></label>
      <label>School motto<input value={motto} onChange={(event) => setMotto(event.target.value)} placeholder="School motto" /></label>
      <label>School logo<input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file, "logo").catch((error: unknown) => setMessage(error instanceof Error ? error.message : "Upload failed.")); }} />{settings?.logoUrl && <img src={settings.logoUrl} alt="Current school logo" width="100" />}</label>
      <label>Principal signature<input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) void upload(file, "signature").catch((error: unknown) => setMessage(error instanceof Error ? error.message : "Upload failed.")); }} />{settings?.signatureUrl && <img src={settings.signatureUrl} alt="Current principal signature" width="160" />}</label>
      <div className="settings-callout"><ShieldCheck size={17} /><span>Logo and principal signature uploads are stored securely in school storage.</span></div>
      <div className="seed-action"><button className="btn btn-primary" onClick={save} disabled={pending}>{pending ? "Saving…" : "Save school profile"}</button>{message && <span role="status">{message}</span>}</div>
    </div>
  </section>;
}

function CurriculumSettings() {
  return <section className="panel settings-panel"><div className="panel-heading"><div><h2>Curriculum</h2><p>NERDC 2025/2026 subject requirements and validation.</p></div></div><div className="curriculum-content"><div className="curriculum-status"><div className="curriculum-icon"><BookOpenCheck size={19} /></div><div><strong>Revised NERDC Curriculum</strong><span>Effective from the 2025/2026 academic session</span></div><span className="pill pill-amber"><i />Deployment required</span></div><div className="curriculum-description">Seed the approved learning areas and subject catalogue for all school sections. Registration validation enforces subject ranges, language and religious-study choices, trade subjects and SSS specialization tracks.</div><div className="curriculum-list">{[
    ["Early years", "8 learning areas · Pre-Nursery & Nursery"],
    ["Lower Basic", "Primary 1–3 · 9–10 subjects"],
    ["Middle Basic", "Primary 4–6 · 11–13 subjects"],
    ["Junior Secondary", "JSS 1–3 · 12–14 subjects"],
    ["Senior Secondary", "SSS 1–3 · 8–9 subjects + track electives"],
  ].map(([title, detail]) => <div key={title}><span className="check-circle"><Check size={13} /></span><strong>{title}</strong><span>{detail}</span></div>)}</div><CurriculumSeedButton /></div></section>;
}

function StaffSettings() {
  const setupData = useQuery(api.setup.getAdminSetupData);
  const createUser = useMutation(api.setup.createUser);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [teacherRoles, setTeacherRoles] = useState<("form_teacher" | "subject_teacher")[]>(["form_teacher"]);
  const [credential, setCredential] = useState<{ username: string; password: string }>();
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function createTeacher(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setCredential(undefined);
    try {
      const created = await createUser({ name, email, teacherRoles });
      setCredential({ username: created.username, password: created.password });
      setName("");
      setEmail("");
      setMessage("Staff account created. Copy the initial password now; it will not be shown again.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not create staff account.");
    } finally {
      setPending(false);
    }
  }
  function toggleRole(role: "form_teacher" | "subject_teacher") {
    setTeacherRoles((current) => current.includes(role) ? current.filter((item) => item !== role) : [...current, role]);
  }
  return <section className="panel settings-panel">
    <div className="panel-heading"><div><h2>Staff accounts</h2><p>Create staff credentials and assign teaching responsibilities.</p></div></div>
    <form className="settings-form" onSubmit={createTeacher}>
      <label>Teacher name<input required value={name} onChange={(event) => setName(event.target.value)} /></label>
      <label>Teacher email<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
      <fieldset><legend>Teacher roles</legend><label><input type="checkbox" checked={teacherRoles.includes("form_teacher")} onChange={() => toggleRole("form_teacher")} /> Form Teacher</label><label><input type="checkbox" checked={teacherRoles.includes("subject_teacher")} onChange={() => toggleRole("subject_teacher")} /> Subject Teacher</label></fieldset>
      <button className="btn btn-primary" disabled={pending || teacherRoles.length === 0}>{pending ? "Creating…" : "Create teacher account"}</button>
    </form>
    {credential && <div className="settings-callout" role="status"><ShieldCheck size={17} /><span>Teacher ID / username: <strong>{credential.username}</strong> · Initial password: <strong>{credential.password}</strong></span></div>}
    {message && <p role="status">{message}</p>}
    {setupData && <><h3>Current staff</h3><div className="table-scroll"><table className="data-table"><thead><tr><th>NAME</th><th>EMAIL</th><th>ROLE</th><th>STATUS</th></tr></thead><tbody>{setupData.users.map((staff) => <tr key={staff.id}><td>{staff.name}</td><td>{staff.email}</td><td>{staff.teacherRoles?.join(" + ") ?? staff.role}</td><td>{staff.isActive ? "Active" : "Inactive"}</td></tr>)}</tbody></table></div><ClassSetupForm /><TeacherAssignmentForm /><StudentPortalIdIssuer students={setupData.students} /></>}
  </section>;
}

function TeacherAssignmentForm() {
  const data = useQuery(api.setup.getAdminSetupData);
  const assignTeacher = useMutation(api.setup.assignTeacher);
  const [teacherId, setTeacherId] = useState("");
  const [classId, setClassId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [sessionId, setSessionId] = useState("");
  const [message, setMessage] = useState("");
  const schoolClass = data?.classes.find((item) => item._id === classId);
  const selectedTeacher = data?.users.find((item) => item.id === teacherId);
  const options = schoolClass ? data?.subjects.filter((item) => item.section === schoolClass.section) ?? [] : [];
  const isPrimaryClass = schoolClass && ["pre_nursery", "nursery", "lower_basic", "middle_basic"].includes(schoolClass.section);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    try {
      const result = await assignTeacher({
        teacherId: teacherId as Id<"users">,
        classId: classId as Id<"classes">,
        sessionId: sessionId as Id<"sessions">,
        subjectId: schoolClass && !["pre_nursery", "nursery", "lower_basic", "middle_basic"].includes(schoolClass.section) ? subjectId as Id<"subjects"> : undefined,
      });
      setMessage("assignedAllSubjects" in result && result.assignedAllSubjects ? "Assigned all subjects for this class." : "Subject assignment saved.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not save teacher assignment.");
    }
  }
  if (!data) return null;
  return <form className="settings-form" onSubmit={submit}>
    <h3>Teacher assignments</h3>
    <label>Teacher<select required value={teacherId} onChange={(event) => setTeacherId(event.target.value)}><option value="">Select teacher</option>{data.users.filter((item) => item.teacherRoles?.includes("subject_teacher") || item.role === "subject_teacher").map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <label>Class<select required value={classId} onChange={(event) => { setClassId(event.target.value); setSubjectId(""); }}><option value="">Select class</option>{data.classes.map((item) => <option key={item._id} value={item._id}>{item.name} {item.arm}</option>)}</select></label>
    {schoolClass && !isPrimaryClass && <label>Subject<select required value={subjectId} onChange={(event) => setSubjectId(event.target.value)}><option value="">Select subject</option>{options.map((subject) => <option key={subject._id} value={subject._id}>{subject.name}</option>)}</select></label>}
    {isPrimaryClass && <p>The assigned form teacher with both roles teaches every subject in Nursery and primary classes.</p>}
    <label>Academic session<select required value={sessionId} onChange={(event) => setSessionId(event.target.value)}><option value="">Select session</option>{data.sessions.map((session) => <option key={session._id} value={session._id}>{session.name}</option>)}</select></label>
    <button className="btn btn-secondary" disabled={!selectedTeacher || !schoolClass}>Save assignment</button>{message && <span role="status">{message}</span>}
  </form>;
}

function StudentPortalIdIssuer({ students }: { students: { id: Id<"students">; name: string; admissionNumber: string }[] }) {
  const resetPortalId = useMutation(api.studentManagement.resetStudentPortalId);
  const [studentId, setStudentId] = useState("");
  const [issuedId, setIssuedId] = useState("");
  const [message, setMessage] = useState("");
  async function issue() {
    if (!studentId) return;
    setIssuedId("");
    setMessage("");
    try {
      const result = await resetPortalId({ studentId: studentId as Id<"students"> });
      setIssuedId(result.portalId);
      setMessage("New portal ID issued. Copy it now; it will not be shown again.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not issue portal ID.");
    }
  }
  return <section className="settings-form"><h3>Student portal access</h3><p>Issue or rotate a student’s private portal ID. The full ID is only displayed once.</p><label>Student<select value={studentId} onChange={(event) => { setStudentId(event.target.value); setIssuedId(""); }}><option value="">Select student</option>{students.map((student) => <option key={student.id} value={student.id}>{student.name} · {student.admissionNumber}</option>)}</select></label><button className="btn btn-secondary" disabled={!studentId} onClick={() => void issue()}>Issue new portal ID</button>{issuedId && <p role="status"><strong>Portal ID: {issuedId}</strong></p>}{message && <p role="status">{message}</p>}</section>;
}

function ClassSetupForm() {
  const data = useQuery(api.setup.getAdminSetupData);
  const createClass = useMutation(api.setup.createClass);
  const [name, setName] = useState("");
  const [arm, setArm] = useState("A");
  const [section, setSection] = useState<"pre_nursery" | "nursery" | "lower_basic" | "middle_basic" | "jss" | "sss">("lower_basic");
  const [levelOrder, setLevelOrder] = useState(3);
  const [sssTrack, setSssTrack] = useState<"science" | "humanities" | "business">("science");
  const [formTeacherId, setFormTeacherId] = useState("");
  const [message, setMessage] = useState("");
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    try {
      await createClass({
        name,
        arm,
        section,
        levelOrder,
        sssTrack: section === "sss" ? sssTrack : undefined,
        formTeacherId: formTeacherId ? formTeacherId as Id<"users"> : undefined,
      });
      setName("");
      setMessage("Class created.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not create class.");
    }
  }
  if (!data) return null;
  return <form className="settings-form" onSubmit={submit}><h3>Create class</h3>
    <label>Class name<input required value={name} onChange={(event) => setName(event.target.value)} placeholder="Primary 5" /></label>
    <label>Arm<input required value={arm} onChange={(event) => setArm(event.target.value)} /></label>
    <label>Section<select value={section} onChange={(event) => { const selected = event.target.value as typeof section; setSection(selected); setLevelOrder(selected === "pre_nursery" ? 1 : selected === "nursery" ? 2 : selected === "lower_basic" ? 3 : selected === "middle_basic" ? 6 : selected === "jss" ? 9 : 12); }}><option value="pre_nursery">Pre-Nursery</option><option value="nursery">Nursery</option><option value="lower_basic">Primary 1–3</option><option value="middle_basic">Primary 4–6</option><option value="jss">Junior Secondary</option><option value="sss">Senior Secondary</option></select></label>
    <label>Level order<input type="number" min={section === "pre_nursery" ? 1 : section === "nursery" ? 2 : section === "lower_basic" ? 3 : section === "middle_basic" ? 6 : section === "jss" ? 9 : 12} max={section === "pre_nursery" ? 1 : section === "nursery" ? 2 : section === "lower_basic" ? 5 : section === "middle_basic" ? 8 : section === "jss" ? 11 : 14} value={levelOrder} onChange={(event) => setLevelOrder(Number(event.target.value))} /></label>
    {section === "sss" && <label>Specialization<select value={sssTrack} onChange={(event) => setSssTrack(event.target.value as typeof sssTrack)}><option value="science">Science</option><option value="humanities">Humanities</option><option value="business">Business</option></select></label>}
    <label>Form teacher<select value={formTeacherId} onChange={(event) => setFormTeacherId(event.target.value)}><option value="">Unassigned</option>{data.users.filter((item) => item.teacherRoles?.includes("form_teacher") || item.role === "form_teacher").map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
    <button className="btn btn-secondary">Create class</button>{message && <span role="status">{message}</span>}
  </form>;
}

function CurriculumSeedButton() {
  const seed = useMutation(api.seedNerdc.seedNerdc);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function seedCurriculum() {
    setPending(true);
    setMessage("");
    try {
      const result = await seed({});
      setMessage(result.message);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Curriculum seeding failed.");
    } finally {
      setPending(false);
    }
  }
  return <div className="seed-action"><button className="btn btn-primary" onClick={seedCurriculum} disabled={pending}><Sparkles size={15} />{pending ? "Seeding…" : "Seed NERDC curriculum"}</button>{message && <span role="status">{message}</span>}</div>;
}

function ParentPortal() {
  return import.meta.env.VITE_CONVEX_URL ? <ConnectedStudentPortal /> : <div className="portal-wrap"><div className="portal-brand"><div className="brand-mark"><BookOpenCheck size={19} /></div><strong>ClassLedger</strong></div><section className="portal-card"><h1>Student portal</h1><p>Connect the school portal to verify your student ID and view published results.</p></section><span className="portal-foot">Secure student portal · ClassLedger</span></div>;
}

function ConnectedStudentPortal() {
  const [portalId, setPortalId] = useState("");
  const [submittedId, setSubmittedId] = useState("");
  const result = useQuery(api.parentPortal.getPublishedReports, submittedId ? { portalId: submittedId } : "skip");
  return <div className="portal-wrap"><div className="portal-brand"><div className="brand-mark"><BookOpenCheck size={19} /></div><strong>ClassLedger</strong></div>
    {!submittedId || result === null ? <section className="portal-card"><div className="portal-icon"><GraduationCap size={23} /></div><h1>Student results portal</h1><p>Enter your school-issued portal ID to see published results.</p><form onSubmit={(event) => { event.preventDefault(); setSubmittedId(portalId.trim()); }}><label>Portal ID<input required value={portalId} onChange={(event) => setPortalId(event.target.value)} autoComplete="off" placeholder="Enter your portal ID" /></label><button className="btn btn-primary">View published results <ArrowRight size={16} /></button></form>{result === null && submittedId && <p role="alert">That portal ID is invalid. Check it and try again.</p>}<small>Your portal ID is private. Anyone who has it can access your published results.</small></section> :
      result === undefined ? <section className="portal-card"><p>Checking your portal ID…</p></section> :
        <section className="portal-card portal-results"><div className="success-icon"><Check size={21} /></div><h1>{result.student.firstName} {result.student.lastName}</h1>
          {result.reports.length ? result.reports.map((report) => <article className="panel" key={report._id}><h2>{report.termName} · {report.className}</h2><p>Term average: <strong>{report.termAverage}%</strong> · Position: {report.classPosition ?? "—"}</p><div className="table-scroll"><table className="data-table"><thead><tr><th>SUBJECT</th><th>SCORE</th><th>GRADE</th></tr></thead><tbody>{report.scores.map((score) => <tr key={score._id}><td>{score.subject}</td><td>{score.total ?? score.eccdeMilestone ?? "—"}</td><td>{score.grade ?? "—"}</td></tr>)}</tbody></table></div></article>) : <p>No reports have been published for this student yet.</p>}
          <button className="btn btn-secondary" onClick={() => { setSubmittedId(""); setPortalId(""); }}>Sign out</button>
        </section>}
    <span className="portal-foot">Secure student portal · ClassLedger</span></div>;
}

function StaffSignIn() {
  const passwordAuth = useSignInWithUsernamePassword({
    signInWithUsernamePassword: api.auth.signInWithEmailAndPassword,
  });
  const bootstrapAdmin = useMutation(api.setup.bootstrapAdmin);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [teacherPassword, setTeacherPassword] = useState("");
  const [bootstrapName, setBootstrapName] = useState("");
  const [bootstrapEmail, setBootstrapEmail] = useState("");
  const [setupSecret, setSetupSecret] = useState("");
  const [bootstrapPassword, setBootstrapPassword] = useState("");
  const [bootstrapPending, setBootstrapPending] = useState(false);

  async function signIn(identity: string, password: string) {
    setError(null);
    const result = await passwordAuth.signIn({ username: identity, password });
    if (result.status !== "complete") setError("Email or teacher ID and password were not accepted.");
  }

  async function handleAdminSignIn(event: React.FormEvent) {
    event.preventDefault();
    await signIn(email, adminPassword);
  }

  async function handleTeacherSignIn(event: React.FormEvent) {
    event.preventDefault();
    await signIn(teacherId, teacherPassword);
  }

  async function handleBootstrap(event: React.FormEvent) {
    event.preventDefault();
    setBootstrapPending(true);
    setError(null);
    try {
      await bootstrapAdmin({ name: bootstrapName, email: bootstrapEmail, setupSecret, password: bootstrapPassword });
      setEmail(bootstrapEmail);
      setAdminPassword(bootstrapPassword);
      setBootstrapName("");
      setSetupSecret("");
      setBootstrapPassword("");
      setError("Administrator account initialized. Signing in…");
      const result = await passwordAuth.signIn({ username: bootstrapEmail, password: bootstrapPassword });
      if (result.status !== "complete") setError("Administrator is initialized. Sign in with the email and password you just set.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not initialize the administrator account.");
    } finally {
      setBootstrapPending(false);
    }
  }

  return <div className="portal-wrap"><div className="portal-brand"><div className="brand-mark"><BookOpenCheck size={19} /></div><strong>ClassLedger</strong></div><section className="portal-card"><div className="portal-icon"><ShieldCheck size={22} /></div><h1>Staff sign in</h1><p>Administrators sign in with their school email. Teachers use the teacher ID issued by an administrator.</p>{error && <div className="auth-error" role="alert">{error}</div>}
    <form onSubmit={handleAdminSignIn}><label>Administrator email<input type="email" required autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} /></label><label>Password<input required type="password" autoComplete="current-password" value={adminPassword} onChange={(event) => setAdminPassword(event.target.value)} /></label><button className="btn btn-primary" disabled={passwordAuth.pending}>{passwordAuth.pending ? "Signing in…" : "Administrator sign in"}</button></form>
    <details><summary>Teacher sign in</summary><form onSubmit={handleTeacherSignIn}><label>Teacher ID<input required autoComplete="username" value={teacherId} onChange={(event) => setTeacherId(event.target.value)} /></label><label>Password<input required type="password" autoComplete="current-password" value={teacherPassword} onChange={(event) => setTeacherPassword(event.target.value)} /></label><button className="btn btn-secondary" disabled={passwordAuth.pending}>Teacher sign in</button></form></details>
    <details><summary>First-time administrator setup</summary><p>One-time setup requires the secret configured by the deployment administrator. Self-service sign-up is disabled.</p><form onSubmit={handleBootstrap}><label>Administrator name<input required value={bootstrapName} onChange={(event) => setBootstrapName(event.target.value)} /></label><label>Administrator email<input type="email" required value={bootstrapEmail} onChange={(event) => setBootstrapEmail(event.target.value)} /></label><label>One-time setup secret<input type="password" required minLength={32} autoComplete="off" value={setupSecret} onChange={(event) => setSetupSecret(event.target.value)} /></label><label>Choose administrator password<input required type="password" minLength={10} autoComplete="new-password" value={bootstrapPassword} onChange={(event) => setBootstrapPassword(event.target.value)} /></label><button className="btn btn-secondary" disabled={bootstrapPending}>{bootstrapPending ? "Setting up…" : "Initialize administrator"}</button></form></details>
    <small>Only active, administrator-provisioned accounts can access staff tools.</small></section><span className="portal-foot">Secure staff access · ClassLedger</span></div>;
}

function AuthenticationBoundary() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const user = useQuery(api.authUsers.currentUser, isAuthenticated ? {} : "skip");
  if (isLoading || (isAuthenticated && user === undefined)) return <div className="auth-loading">Checking your secure session…</div>;
  if (!isAuthenticated) return <StaffSignIn />;
  if (!user?.isActive) return <div className="portal-wrap"><section className="portal-card"><h1>Account access unavailable</h1><p>Your school account is inactive or has not been provisioned. Contact the school administrator.</p></section></div>;
  return <Workspace user={user} />;
}

function AccessNotice() {
  return <section className="panel"><h2>Administrator access required</h2><p>Your account can view results but cannot edit scores or school settings.</p></section>;
}

function Workspace({ user }: { user: CurrentUser | null }) {
  const [rows, setRows] = useState<Student[]>(initialStudents);
  const isAdmin = user?.role === "admin";
  const isDemo = !import.meta.env.VITE_CONVEX_URL;
  return <Shell user={user}><Routes>
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="/dashboard" element={<Dashboard />} />
    <Route path="/students" element={isAdmin ? user ? <ConnectedStudentsPage /> : <StudentsPage rows={rows} setRows={setRows} /> : isDemo ? <StudentsPage rows={rows} setRows={setRows} /> : <AccessNotice />} />
    <Route path="/score-entry" element={isAdmin ? <ConnectedScoreEntry /> : <AccessNotice />} />
    <Route path="/broadsheet" element={isDemo ? <Broadsheet isAdmin={isAdmin} /> : <ConnectedBroadsheet isAdmin={isAdmin} />} />
    <Route path="/reports" element={isDemo ? <ReportCards isAdmin={isAdmin} /> : isAdmin ? <ConnectedReportCards /> : <AccessNotice />} />
    <Route path="/settings" element={isAdmin ? <SettingsPage /> : <AccessNotice />} />
    <Route path="*" element={<Dashboard />} />
  </Routes></Shell>;
}

export default function App() {
  const location = useLocation();
  if (location.pathname === "/portal") return <ParentPortal />;
  return import.meta.env.VITE_CONVEX_URL ? <AuthenticationBoundary /> : <Workspace user={null} />;
}
