import { useMemo, useState, type ReactNode } from "react";
import { Link, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { getCoreRowModel, useReactTable } from "@tanstack/react-table";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useSignInWithGoogle, useOauth } from "@convex-dev/auth/methods/google/react";
import {
  ArrowDownToLine, ArrowRight, Bell, BookOpenCheck, Check, ChevronDown, ChevronLeft,
  ChevronRight, CircleHelp, ClipboardCheck, ClipboardList, FileSpreadsheet, FileText,
  GraduationCap, LayoutDashboard, Menu, MoreHorizontal, Plus, Printer, Search,
  Settings2, ShieldCheck, Sparkles, Table2, Upload, UsersRound, X,
} from "lucide-react";
import { navItems, students as initialStudents, subjects, type Student } from "./data";
import { api } from "../convex/_generated/api";

const iconMap = { LayoutDashboard, UsersRound, ClipboardList, Table2, FileText, Settings2 };
const roleOptions = ["Administrator", "Subject teacher", "Form teacher", "Parent portal"];
const demoScores = [
  [17, 18, 53], [16, 15, 44], [19, 20, 58], [14, 14, 40], [18, 17, 49],
];
const basicGrade = (total: number) => total >= 80 ? "A" : total >= 70 ? "B" : total >= 60 ? "C" : total >= 50 ? "D" : total >= 40 ? "E" : "F";
const gradeRemark = (total: number) => total >= 80 ? "Excellent" : total >= 70 ? "Very Good" : total >= 60 ? "Good" : total >= 50 ? "Pass" : "Needs support";

function Shell({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [role, setRole] = useState(roleOptions[0]);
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
          {navItems.map((item) => {
            const Icon = iconMap[item.icon as keyof typeof iconMap];
            const active = location.pathname === item.to || (item.to === "/dashboard" && location.pathname === "/");
            return <Link key={item.to} to={item.to} className={`nav-link ${active ? "active" : ""}`} onClick={() => setSidebarOpen(false)}>
              <Icon size={18} strokeWidth={active ? 2.2 : 1.8} /><span>{item.title}</span>
              {item.to === "/score-entry" && <span className="nav-badge">3</span>}
            </Link>;
          })}
        </nav>
        <div className="nav-caption second-caption">SYSTEM</div>
        <Link className="nav-link" to="/settings"><CircleHelp size={18} /><span>Help & support</span></Link>
        <div className="sidebar-bottom">
          <div className="plan-card"><div className="plan-icon"><Sparkles size={16} /></div><strong>Ready for a new term?</strong><p>Set up your session and get your school ready.</p><Link to="/settings">Complete setup <ArrowRight size={14} /></Link></div>
          <button className="profile-button">
            <div className="profile-avatar">AO</div>
            <span className="profile-info"><strong>Amara Okonkwo</strong><small>{role}</small></span>
            <MoreHorizontal size={19} />
          </button>
        </div>
      </aside>
      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">
            <button className="icon-btn mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu size={19} /></button>
            <span>Workspace</span><ChevronRight size={14} /><strong>{navItems.find((item) => item.to === location.pathname)?.title ?? "Overview"}</strong>
          </div>
          <div className="top-actions">
            <span className="preview-tag">SAMPLE DATA</span>
            <label className="role-picker"><ShieldCheck size={15} /><select value={role} onChange={(event) => setRole(event.target.value)} aria-label="Preview role">
              {roleOptions.map((option) => <option key={option}>{option}</option>)}
            </select><ChevronDown size={13} /></label>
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

type ScoreRow = { id: string; name: string; admission: string; scores: [number, number, number] };
function ScoreEntry() {
  const [selectedSubject, setSelectedSubject] = useState(subjects[0]);
  const [submitted, setSubmitted] = useState(false);
  const [scores, setScores] = useState<ScoreRow[]>(initialStudents.slice(0, 5).map((student, index) => ({
    id: student.id, name: `${student.firstName} ${student.lastName}`, admission: student.admissionNumber, scores: demoScores[index] as [number, number, number],
  })));
  const totals = scores.map((row) => row.scores.reduce((sum, value) => sum + value, 0));
  const stats = totals.length ? { highest: Math.max(...totals), lowest: Math.min(...totals), average: Math.round(totals.reduce((sum, value) => sum + value, 0) / totals.length) } : { highest: 0, lowest: 0, average: 0 };
  const positions = useMemo(() => {
    const ordered = totals.map((total, index) => ({ total, index })).sort((a, b) => b.total - a.total);
    const ranks = Array(scores.length).fill(0) as number[];
    let position = 0;
    ordered.forEach((entry, index) => {
      if (ordered[index - 1]?.total !== entry.total) position = index + 1;
      ranks[entry.index] = position;
    });
    return ranks;
  }, [totals, scores.length]);
  function changeScore(index: number, part: number, value: string) {
    const maximum = part === 2 ? 60 : 20;
    const number = value === "" ? 0 : Number(value);
    if (!Number.isFinite(number) || number < 0 || number > maximum) return;
    setScores((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, scores: row.scores.map((score, scoreIndex) => scoreIndex === part ? number : score) as [number, number, number] } : row));
  }
  async function downloadScoreTemplate() {
    const XLSX = await import("@e965/xlsx");
    const sheet = XLSX.utils.aoa_to_sheet([["Admission Number", "Student Name", "CA1 (20)", "CA2 (20)", "Exam (60)"], ...scores.map((row) => [row.admission, row.name, ...row.scores])]);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, sheet, "Scores");
    XLSX.writeFile(workbook, "primary-5a-score-template.xlsx");
  }
  function uploadScores(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const XLSX = await import("@e965/xlsx");
        const workbook = XLSX.read(reader.result, { type: "array" });
        const rows = XLSX.utils.sheet_to_json<Record<string, string | number>>(workbook.Sheets[workbook.SheetNames[0]]);
        setScores((current) => current.map((student) => {
          const entry = rows.find((row) => String(row["Admission Number"] ?? "").trim() === student.admission);
          if (!entry) return student;
          const values = [entry["CA1 (20)"], entry["CA2 (20)"], entry["Exam (60)"]].map(Number);
          if (values.some((value, index) => !Number.isFinite(value) || value < 0 || value > (index === 2 ? 60 : 20))) throw new Error(`Invalid score for ${student.admission}.`);
          return { ...student, scores: values as [number, number, number] };
        }));
      } catch (error) {
        window.alert(error instanceof Error ? error.message : "The score workbook could not be read.");
      }
    };
    reader.readAsArrayBuffer(file);
  }
  return <>
    <PageHeading eyebrow="ASSESSMENT" title="Score entry" description="Enter continuous assessment and examination scores for your class." action={<button className="btn btn-secondary" onClick={downloadScoreTemplate}><ArrowDownToLine size={15} /> Download template</button>} />
    <div className="score-selectors">
      <div className="selector-group"><label>Class</label><button className="select-control">Primary 5 A <ChevronDown size={14} /></button></div>
      <div className="selector-group"><label>Session & term</label><button className="select-control">2025/2026 · 2nd Term <ChevronDown size={14} /></button></div>
      <div className="selector-group"><label>Subject</label><select className="select-control" value={selectedSubject} onChange={(event) => setSelectedSubject(event.target.value)}>{subjects.map((subject) => <option key={subject}>{subject}</option>)}</select></div>
      <div className="selector-spacer" /><label className="btn btn-secondary file-label upload-score"><Upload size={15} /> Upload scores<input type="file" accept=".xlsx,.xls,.csv" onChange={(event) => uploadScores(event.target.files?.[0])} /></label>
    </div>
    <div className="score-context"><div><div className="subject-icon"><BookOpenCheck size={18} /></div><div><strong>{selectedSubject}</strong><span>Primary 5 A <i className="dot" /> 5 students registered</span></div></div><span className={`pill ${submitted ? "pill-green" : "pill-gray"}`}><i />{submitted ? "Submitted for approval" : "Draft"}</span></div>
    <section className="panel score-panel">
      <div className="score-table-wrap"><table className="data-table score-table"><thead><tr><th>STUDENT</th><th>CA 1 <small>/ 20</small></th><th>CA 2 <small>/ 20</small></th><th>EXAM <small>/ 60</small></th><th>TOTAL <small>/ 100</small></th><th>GRADE</th><th>POSITION</th><th>CLASS AVG.</th><th>REMARK</th></tr></thead><tbody>
        {scores.map((row, index) => {
          const total = row.scores.reduce((sum, score) => sum + score, 0);
          return <tr key={row.id}><td><div className="person-cell"><div className={`person-avatar avatar-${index}`}>{row.name.split(" ").map((word) => word[0]).join("")}</div><div><strong>{row.name}</strong><small>{row.admission}</small></div></div></td>
            {row.scores.map((score, part) => <td key={part}><input className="score-input" type="number" min="0" max={part === 2 ? 60 : 20} value={score || ""} disabled={submitted} onChange={(event) => changeScore(index, part, event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); const inputs = Array.from(document.querySelectorAll<HTMLInputElement>(".score-input")); inputs[inputs.indexOf(event.currentTarget) + 1]?.focus(); } }} /></td>)}
            <td><strong>{total}</strong></td><td><span className="grade-chip">{basicGrade(total)}</span></td><td>{positions[index]}{positions[index] === 1 ? "st" : positions[index] === 2 ? "nd" : "th"}</td><td>{stats.average}</td><td className="remark-cell">{gradeRemark(total)}</td>
          </tr>;
        })}
      </tbody></table></div>
      <div className="score-summary"><span><strong>{scores.length}</strong> students <i className="dot" /> Highest: <strong>{stats.highest}</strong> <i className="dot" /> Lowest: <strong>{stats.lowest}</strong> <i className="dot" /> Class avg: <strong>{stats.average}</strong></span><span className="keyboard-hint">Tip: press <kbd>Tab</kbd> or <kbd>Enter</kbd> to move between scores</span></div>
    </section>
    <div className="score-footer"><div className="save-state"><Check size={15} /><span>All changes saved locally</span></div><button className={`btn ${submitted ? "btn-secondary" : "btn-primary"}`} onClick={() => setSubmitted(true)} disabled={submitted}><ClipboardCheck size={16} />{submitted ? "Submitted" : "Submit for approval"}{!submitted && <ArrowRight size={15} />}</button></div>
  </>;
}

function Broadsheet() {
  const rows = initialStudents.slice(0, 5).map((student, studentIndex) => {
    const marks = subjects.slice(0, 6).map((_, index) => (demoScores[studentIndex][index % 3] + (index * 4)) % 100);
    return { student, marks, average: Math.round(marks.reduce((sum, value) => sum + value, 0) / marks.length) };
  }).sort((a, b) => b.average - a.average);
  return <>
    <PageHeading eyebrow="CLASSROOM" title="Class broadsheet" description="A complete view of student performance across all registered subjects." action={<button className="btn btn-secondary" onClick={() => window.print()}><Printer size={15} /> Print broadsheet</button>} />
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

function TraitGroup({ title, labels }: { title: string; labels: string[] }) {
  return <div className="trait-group"><strong>{title}</strong><div className="trait-list">{labels.slice(0, 4).map((label, index) => <div key={label}><span>{label}</span><span className="rating-dots">{Array.from({ length: 5 }, (_, dot) => <i key={dot} className={dot < (index % 2 ? 4 : 5) ? "filled" : ""} />)}</span></div>)}</div></div>;
}

function ReportCards() {
  const [selected, setSelected] = useState(initialStudents[0]);
  return <>
    <PageHeading eyebrow="PUBLISHED RESULTS" title="Report cards" description="Review student performance and print term report cards." action={<button className="btn btn-primary" onClick={() => window.print()}><Printer size={15} /> Print report card</button>} />
    <div className="report-toolbar"><div className="selector-group"><label>Student</label><select className="select-control" value={selected.id} onChange={(event) => setSelected(initialStudents.find((item) => item.id === event.target.value) ?? initialStudents[0])}>{initialStudents.map((student) => <option key={student.id} value={student.id}>{student.firstName} {student.lastName} · {student.admissionNumber}</option>)}</select></div><div className="selector-group"><label>Published term</label><button className="select-control">2025/2026 · 2nd Term <ChevronDown size={14} /></button></div><span className="pill pill-green"><i /> Published</span></div>
    <div className="report-print-area"><ReportCard student={selected} /></div>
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
    <PageHeading eyebrow="ADMINISTRATION" title="School setup" description="Configure school details, academic sessions, grading and curriculum." action={<button className="btn btn-primary"><Check size={15} /> Save changes</button>} />
    <div className="settings-layout"><nav className="settings-tabs">{tabs.map((tab) => <button key={tab} onClick={() => setActiveTab(tab)} className={activeTab === tab ? "selected" : ""}>{tab === "School profile" ? <GraduationCap size={16} /> : tab === "Sessions & terms" ? <ClipboardList size={16} /> : tab === "Grading" ? <FileSpreadsheet size={16} /> : tab === "Curriculum" ? <BookOpenCheck size={16} /> : <UsersRound size={16} />}{tab}<ChevronRight size={14} /></button>)}</nav>
      <div className="settings-content">
        <section className="panel settings-panel"><div className="panel-heading"><div><h2>{activeTab}</h2><p>{activeTab === "Curriculum" ? "NERDC 2025/2026 subject requirements and validation." : "These details appear on school communications and report cards."}</p></div></div>
          {activeTab === "Curriculum" ? <div className="curriculum-content"><div className="curriculum-status"><div className="curriculum-icon"><BookOpenCheck size={19} /></div><div><strong>Revised NERDC Curriculum</strong><span>Effective from the 2025/2026 academic session</span></div><span className="pill pill-amber"><i />Deployment required</span></div><div className="curriculum-description">Seed the approved learning areas and subject catalogue for all school sections. Registration validation enforces subject ranges, language and religious-study choices, trade subjects and SSS specialization tracks.</div><div className="curriculum-list">{[
            ["Early years", "8 learning areas · Pre-Nursery & Nursery"],
            ["Lower Basic", "Primary 1–3 · 9–10 subjects"],
            ["Middle Basic", "Primary 4–6 · 11–13 subjects"],
            ["Junior Secondary", "JSS 1–3 · 12–14 subjects"],
            ["Senior Secondary", "SSS 1–3 · 8–9 subjects + track electives"],
          ].map(([title, detail]) => <div key={title}><span className="check-circle"><Check size={13} /></span><strong>{title}</strong><span>{detail}</span></div>)}</div>{import.meta.env.VITE_CONVEX_URL ? <CurriculumSeedButton /> : <button className="btn btn-primary" disabled><Sparkles size={15} />Configure Convex to seed</button>}</div> : <div className="settings-form"><label>School name<input defaultValue="Greenfield Academy" /></label><label>School address<input defaultValue="12 Unity Crescent, Ikeja, Lagos State" /></label><label>School motto<input defaultValue="Excellence through knowledge, character and service" /></label><div className="settings-callout"><ShieldCheck size={17} /><span>School settings are securely managed by your administrator.</span></div></div>}
        </section>
        <section className="panel settings-panel compact-settings"><h3>Current academic session</h3><div className="setting-row"><div><strong>2025/2026</strong><span>2nd Term · In progress</span></div><button className="btn btn-secondary">Manage session</button></div><div className="setting-row"><div><strong>Assessment weighting</strong><span>CA 1 20% · CA 2 20% · Examination 60%</span></div><button className="plain-link">Edit <ArrowRight size={14} /></button></div></section>
      </div>
    </div>
  </>;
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
  const [admission, setAdmission] = useState("");
  const [pin, setPin] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  return <div className="portal-wrap"><div className="portal-brand"><div className="brand-mark"><BookOpenCheck size={19} /></div><strong>ClassLedger</strong></div>{!loggedIn ? <section className="portal-card"><div className="portal-icon"><GraduationCap size={23} /></div><h1>Welcome back</h1><p>Sign in to view your child’s published school results.</p><form onSubmit={(event) => { event.preventDefault(); setLoggedIn(true); }}><label>Admission number<input required value={admission} onChange={(event) => setAdmission(event.target.value)} placeholder="e.g. NGA/24/001" /></label><label>Parent access PIN<input required type="password" inputMode="numeric" minLength={4} maxLength={12} value={pin} onChange={(event) => setPin(event.target.value)} placeholder="Enter your PIN" /></label><button className="btn btn-primary">View results <ArrowRight size={16} /></button></form><small>Your PIN was provided by the school administrator.</small></section> : <section className="portal-card portal-results"><div className="success-icon"><Check size={21} /></div><h1>Results are not published yet</h1><p>We couldn’t find published term reports for this admission number. Please check back after the school publishes results.</p><button className="btn btn-secondary" onClick={() => setLoggedIn(false)}>Back to sign in</button></section>}<span className="portal-foot">Secure parent portal · Greenfield Academy</span></div>;
}

function StaffSignIn() {
  const { signIn } = useSignInWithGoogle(api.auth);
  const { flowError } = useOauth();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSignIn() {
    setPending(true);
    setError(null);
    try {
      const result = await signIn({ redirectTo: window.location.origin });
      if (result.status === "error") setError("Sign-in could not be started. Check the Google OAuth configuration.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Google sign-in failed. Please try again.");
    } finally {
      setPending(false);
    }
  }

  const flowErrorMessage = flowError
    ? flowError.error === "ACCESS_DENIED"
      ? "Google sign-in was cancelled."
      : "Google sign-in failed. Please try again."
    : null;

  return <div className="portal-wrap"><div className="portal-brand"><div className="brand-mark"><BookOpenCheck size={19} /></div><strong>ClassLedger</strong></div><section className="portal-card"><div className="portal-icon"><ShieldCheck size={22} /></div><h1>Staff sign in</h1><p>Sign in with your school Google account to manage classes and results.</p>{(error || flowErrorMessage) && <div className="auth-error" role="alert">{error ?? flowErrorMessage}</div>}<button className="btn btn-primary" onClick={handleSignIn} disabled={pending}>{pending ? "Connecting…" : "Continue with Google"}<ArrowRight size={16} /></button><small>Only active school accounts can access staff tools.</small></section><span className="portal-foot">Secure staff access · Greenfield Academy</span></div>;
}

function AuthenticationBoundary({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated } = useConvexAuth();
  const user = useQuery(api.authUsers.currentUser, isAuthenticated ? {} : "skip");
  if (isLoading || (isAuthenticated && user === undefined)) return <div className="auth-loading">Checking your secure session…</div>;
  if (!isAuthenticated) return <StaffSignIn />;
  if (!user?.isActive) return <div className="portal-wrap"><section className="portal-card"><h1>Account access unavailable</h1><p>Your school account is inactive or has not been provisioned. Contact the school administrator.</p></section></div>;
  return children;
}

export default function App() {
  const [rows, setRows] = useState<Student[]>(initialStudents);
  const location = useLocation();
  if (location.pathname === "/portal") return <ParentPortal />;
  const staffRoutes = <Shell><Routes>
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="/dashboard" element={<Dashboard />} />
    <Route path="/students" element={<StudentsPage rows={rows} setRows={setRows} />} />
    <Route path="/score-entry" element={<ScoreEntry />} />
    <Route path="/broadsheet" element={<Broadsheet />} />
    <Route path="/reports" element={<ReportCards />} />
    <Route path="/settings" element={<SettingsPage />} />
    <Route path="*" element={<Dashboard />} />
  </Routes></Shell>;
  return import.meta.env.VITE_CONVEX_URL
    ? <AuthenticationBoundary>{staffRoutes}</AuthenticationBoundary>
    : staffRoutes;
}
