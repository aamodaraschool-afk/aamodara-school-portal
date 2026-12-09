"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, Plus, Download, Eye, Edit, FileText, X, Printer } from "lucide-react";
import {
  INITIAL_STUDENTS,
  CLASS_OPTIONS,
  getClassLabel,
  getShortClassLabel,
  type Student,
  type StudentCategory,
  type Gender,
} from "@/lib/mockData";

const STORAGE_KEY = "aamodara_students_2026_27";

function loadStudents(): Student[] {
  if (typeof window === "undefined") return INITIAL_STUDENTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STUDENTS;
    const parsed = JSON.parse(raw) as Student[];
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // ignore malformed cache and fall back to the canonical roster
  }
  return INITIAL_STUDENTS;
}

function Badge({ children, tone = "slate" }: { children: React.ReactNode; tone?: "slate" | "green" | "red" | "blue" | "pink" | "amber" }) {
  const tones: Record<string, string> = {
    slate: "bg-slate-100 text-slate-700",
    green: "bg-emerald-100 text-emerald-700",
    red: "bg-red-100 text-red-700",
    blue: "bg-blue-100 text-blue-700",
    pink: "bg-pink-100 text-pink-700",
    amber: "bg-amber-100 text-amber-700",
  };
  return <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export default function StudentsPage() {
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [search, setSearch] = useState("");
  const [filterStd, setFilterStd] = useState<string>("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewProfile, setViewProfile] = useState<Student | null>(null);
  const [editProfile, setEditProfile] = useState<Student | null>(null);
  const [bonafide, setBonafide] = useState<Student | null>(null);

  useEffect(() => {
    setStudents(loadStudents());
  }, []);

  function persist(next: Student[]) {
    setStudents(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return students.filter((s) => {
      const matchSearch =
        !q ||
        s.fullName.toLowerCase().includes(q) ||
        s.studentPen.toLowerCase().includes(q) ||
        s.grNumber.toLowerCase().includes(q) ||
        s.fatherName.toLowerCase().includes(q) ||
        String(s.rollNumber) === q;
      const matchStd = filterStd === "all" || s.standard === Number(filterStd);
      return matchSearch && matchStd;
    });
  }, [students, search, filterStd]);

  function exportCSV() {
    const header = ["Student PEN", "GR No", "Roll No", "Student Name", "Class", "Division", "Gender", "Father Name", "Mother Name", "Guardian", "Category", "BPL", "CWSN", "Status"];
    const rows = filtered.map((s) => [
      s.studentPen,
      s.grNumber,
      s.rollNumber,
      s.fullName,
      s.classLabel,
      s.division,
      s.gender,
      s.fatherName,
      s.motherName,
      s.guardianName,
      s.category,
      s.bpl ? "Yes" : "No",
      s.cwsn ? "Yes" : "No",
      s.status,
    ]);
    const blob = new Blob([[header, ...rows].map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aamodara-students-2026-27.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">General Register (GR) &amp; Students</h2>
          <p className="text-sm text-slate-500 mt-1">Shree Aamodara Primary School (UDISE: 24270500301) • 2026-27 • {students.length} students</p>
        </div>
        <div className="flex gap-2">
          <button onClick={exportCSV} className="inline-flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50">
            <Download size={16} /> Export CSV
          </button>
          <button onClick={() => setShowAddModal(true)} className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800">
            <Plus size={16} /> Add Student
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by PEN, GR, Name, Father..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
          />
        </div>
        <select value={filterStd} onChange={(e) => setFilterStd(e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-lg">
          <option value="all">All Classes</option>
          {CLASS_OPTIONS.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-left text-slate-600">
                <th className="px-4 py-3 font-medium">Student PEN</th>
                <th className="px-4 py-3 font-medium">GR No</th>
                <th className="px-4 py-3 font-medium">Roll</th>
                <th className="px-4 py-3 font-medium">Student Name</th>
                <th className="px-4 py-3 font-medium">Class</th>
                <th className="px-4 py-3 font-medium">Gender</th>
                <th className="px-4 py-3 font-medium">Father Name</th>
                <th className="px-4 py-3 font-medium">Mother Name</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Flags</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">{s.studentPen}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{s.grNumber}</td>
                  <td className="px-4 py-3">{s.rollNumber}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{s.fullName}</td>
                  <td className="px-4 py-3">{getShortClassLabel(s.standard)}</td>
                  <td className="px-4 py-3"><Badge tone={s.gender === "Female" ? "pink" : "blue"}>{s.gender}</Badge></td>
                  <td className="px-4 py-3">{s.fatherName}</td>
                  <td className="px-4 py-3">{s.motherName}</td>
                  <td className="px-4 py-3"><Badge>{s.category}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {s.bpl && <Badge tone="amber">BPL</Badge>}
                      {s.cwsn && <Badge tone="red">CWSN</Badge>}
                      {s.isRepeater && <Badge>Repeater</Badge>}
                      {!s.bpl && !s.cwsn && !s.isRepeater && <span className="text-slate-300">—</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => setViewProfile(s)} className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500" title="View Profile"><Eye size={15} /></button>
                      <button onClick={() => setEditProfile({ ...s })} className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500" title="Edit"><Edit size={15} /></button>
                      <button onClick={() => setBonafide(s)} className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500" title="Bonafide Certificate"><FileText size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-slate-200 text-xs text-slate-500">
          Showing {filtered.length} of {students.length} students
        </div>
      </div>
      {showAddModal && (
        <StudentFormModal
          title="Add New Student (GR Entry)"
          initial={null}
          onClose={() => setShowAddModal(false)}
          onSave={(s) => {
            const next = [...students, { ...s, id: `stu-${String(students.length + 1).padStart(3, "0")}` }];
            persist(next);
            setShowAddModal(false);
          }}
        />
      )}

      {editProfile && (
        <StudentFormModal
          title="Edit Student"
          initial={editProfile}
          onClose={() => setEditProfile(null)}
          onSave={(s) => {
            const next = students.map((x) => (x.id === s.id ? s : x));
            persist(next);
            setEditProfile(null);
          }}
        />
      )}

      {viewProfile && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="font-semibold text-slate-800">Student Profile</h3>
              <button onClick={() => setViewProfile(null)} className="p-1 rounded hover:bg-slate-100"><X size={18} /></button>
            </div>
            <div className="px-6 py-4 space-y-3 text-sm">
              {[
                ["Student PEN", viewProfile.studentPen],
                ["GR Number", viewProfile.grNumber],
                ["Name", viewProfile.fullName],
                ["Class", `${getClassLabel(viewProfile.standard)} (Div ${viewProfile.division})`],
                ["Roll No", String(viewProfile.rollNumber)],
                ["Gender", viewProfile.gender],
                ["Father Name", viewProfile.fatherName],
                ["Mother Name", viewProfile.motherName],
                ["Guardian", viewProfile.guardianName],
                ["Category", viewProfile.category],
                ["BPL", viewProfile.bpl ? "Yes" : "No"],
                ["CWSN", viewProfile.cwsn ? "Yes" : "No"],
                ["Repeater", viewProfile.isRepeater ? "Yes" : "No"],
                ["Status", viewProfile.status],
                ["Academic Year", viewProfile.academicYear],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4">
                  <span className="text-slate-500">{k}</span>
                  <span className="font-medium text-slate-800 text-right">{v}</span>
                </div>
              ))}
            </div>
            <div className="px-6 py-3 border-t border-slate-200 flex justify-end gap-2">
              <button onClick={() => { setBonafide(viewProfile); setViewProfile(null); }} className="px-4 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50">Bonafide</button>
              <button onClick={() => setViewProfile(null)} className="px-4 py-2 text-sm bg-slate-900 text-white rounded-lg hover:bg-slate-800">Close</button>
            </div>
          </div>
        </div>
      )}

      {bonafide && <BonafideModal student={bonafide} onClose={() => setBonafide(null)} />}
    </div>
  );
}
interface StudentFormModalProps {
  title: string;
  initial: Student | null;
  onClose: () => void;
  onSave: (student: Student) => void;
}

function StudentFormModal({ title, initial, onClose, onSave }: StudentFormModalProps) {
  const [form, setForm] = useState<Omit<Student, "id">>({
    studentPen: initial?.studentPen ?? "",
    grNumber: initial?.grNumber ?? "",
    rollNumber: initial?.rollNumber ?? 1,
    fullName: initial?.fullName ?? "",
    standard: initial?.standard ?? 0,
    classLabel: initial?.classLabel ?? "UKG/KG2/PP1",
    division: "A",
    gender: initial?.gender ?? "Male",
    fatherName: initial?.fatherName ?? "",
    motherName: initial?.motherName ?? "",
    guardianName: initial?.guardianName ?? "",
    guardianPhone: initial?.guardianPhone ?? "",
    category: initial?.category ?? "General",
    bpl: initial?.bpl ?? false,
    cwsn: initial?.cwsn ?? false,
    isRepeater: initial?.isRepeater ?? false,
    status: "Active",
    academicYear: "2026-27",
  });

  function set<K extends keyof Omit<Student, "id">>(key: K, value: Omit<Student, "id">[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-800">{title}</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-100"><X size={18} /></button>
        </div>
        <form
          className="px-6 py-4 grid grid-cols-1 sm:grid-cols-2 gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            onSave({ id: initial?.id ?? "", ...form });
          }}
        >
          {[
            { key: "studentPen", label: "Student PEN" },
            { key: "grNumber", label: "GR Number" },
            { key: "fullName", label: "Student Name" },
            { key: "fatherName", label: "Father Name" },
            { key: "motherName", label: "Mother Name" },
            { key: "guardianName", label: "Guardian Name" },
            { key: "guardianPhone", label: "Guardian Phone" },
          ].map((f) => (
            <label key={f.key} className="block">
              <span className="block text-xs font-medium text-slate-600 mb-1">{f.label}</span>
              <input
                required
                value={String(form[f.key as keyof typeof form])}
                onChange={(e) => set(f.key as keyof typeof form, e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </label>
          ))}
          <label className="block">
            <span className="block text-xs font-medium text-slate-600 mb-1">Roll Number</span>
            <input type="number" min={1} value={form.rollNumber} onChange={(e) => set("rollNumber", Number(e.target.value))} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg" />
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-slate-600 mb-1">Class</span>
            <select
              value={form.standard}
              onChange={(e) => {
                const std = Number(e.target.value);
                setForm((prev) => ({ ...prev, standard: std, classLabel: CLASS_OPTIONS.find((c) => c.value === std)?.label ?? "" }));
              }}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            >
              {CLASS_OPTIONS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
            </select>
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-slate-600 mb-1">Gender</span>
            <select value={form.gender} onChange={(e) => set("gender", e.target.value as Gender)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg">
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </select>
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-slate-600 mb-1">Category</span>
            <select value={form.category} onChange={(e) => set("category", e.target.value as StudentCategory)} className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg">
              {["OBC", "SC", "ST", "General"].map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <div className="sm:col-span-2 flex gap-4">
            {(["bpl", "cwsn", "isRepeater"] as const).map((flag) => (
              <label key={flag} className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={form[flag]} onChange={(e) => set(flag, e.target.checked)} />
                {flag.toUpperCase()}
              </label>
            ))}
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm bg-slate-900 text-white rounded-lg hover:bg-slate-800">Save Student</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function BonafideModal({ student, onClose }: { student: Student; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="no-print flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-800">Bonafide Certificate</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-slate-100"><X size={18} /></button>
        </div>
        <div className="p-8 text-slate-900 text-sm">
          <div className="text-center border-b-2 border-slate-900 pb-3">
            <h2 className="text-xl font-bold">Shree Aamodara Primary School</h2>
            <p className="text-xs">UDISE: 24270500301 • Dhansura, Aravalli • Academic Year 2026-27</p>
          </div>
          <p className="mt-8 font-semibold">To Whom It May Concern</p>
          <p className="mt-4 leading-7">
            This is to certify that <strong>{student.fullName}</strong> (Student PEN: <strong>{student.studentPen}</strong>, GR No: {student.grNumber}, Roll No: {student.rollNumber}) is/was a bonafide student of this school in <strong>{getClassLabel(student.standard)}</strong>, Division {student.division}, during the academic year 2026-27.
          </p>
          <p className="mt-4 leading-7">
            Father&apos;s Name: <strong>{student.fatherName}</strong> • Mother&apos;s Name: <strong>{student.motherName}</strong> • Guardian: {student.guardianName}. Category: {student.category}. {student.bpl ? "BPL: Yes. " : ""}{student.cwsn ? "CWSN: Yes. " : ""}
          </p>
          <p className="mt-8">This certificate is issued for official use.</p>
          <div className="mt-16 flex justify-between text-xs">
            <div className="border-t border-slate-900 pt-2 w-44">Class Teacher</div>
            <div className="border-t border-slate-900 pt-2 w-44">Principal</div>
          </div>
          <p className="mt-8 text-center text-[10px] text-slate-500">Created by ANU Education • Shailendrasinh Rathod</p>
        </div>
        <div className="no-print px-6 py-3 border-t border-slate-200 flex justify-end">
          <button onClick={() => window.print()} className="inline-flex items-center gap-2 px-4 py-2 text-sm bg-slate-900 text-white rounded-lg hover:bg-slate-800">
            <Printer size={16} /> Print Bonafide
          </button>
        </div>
      </div>
    </div>
  );
}
