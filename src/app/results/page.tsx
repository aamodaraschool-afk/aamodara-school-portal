"use client";

import { useMemo, useState } from "react";
import { Search, Printer, X, Trophy, Users, Award, ArrowUpDown } from "lucide-react";
import patrakData from "@/data/results/std7-sem1-patrak-c.json";

interface SubjectScore {
  trimasik: number;
  satrant: number;
  swadhyay: number;
  total: number;
  grade: string;
}

interface MarksRecord {
  gujarati: SubjectScore;
  maths: SubjectScore;
  hindi: SubjectScore;
  english: SubjectScore;
  science: SubjectScore;
  socialScience: SubjectScore;
  sanskrit: SubjectScore;
}

interface StudentPatrakRecord {
  rollNo: number;
  name: string;
  grNumber: string;
  dob: string;
  gender: string;
  category: string;
  marks: MarksRecord;
  grandTotal: number;
  percentage: number;
  overallGrade: string;
  rank: number;
}

interface GradeBucket {
  boys: number;
  girls: number;
  total: number;
}

interface CategorySummaryRow {
  category: string;
  boys: number;
  girls: number;
  A: GradeBucket;
  B: GradeBucket;
  C: GradeBucket;
  D: GradeBucket;
  E: GradeBucket;
}

interface SubjectMeta {
  key: keyof MarksRecord;
  label: string;
  code: string;
}

interface PatrakMetadata {
  schoolName: string;
  taluka: string;
  district: string;
  academicYear: string;
  documentType: string;
  standard: number;
  semester: number;
  maxMarksPerSubject: number;
  totalMaxMarks: number;
  subjects: SubjectMeta[];
}

interface PatrakData {
  metadata: PatrakMetadata;
  students: StudentPatrakRecord[];
  categorySummary: CategorySummaryRow[];
}

const data = patrakData as unknown as PatrakData;
const GRADE_ORDER = ["A", "B", "C", "D", "E"] as const;
type Grade = (typeof GRADE_ORDER)[number];

function gradeBadgeClass(grade: string): string {
  switch (grade) {
    case "A":
      return "bg-emerald-100 text-emerald-700 border-emerald-200";
    case "B":
      return "bg-blue-100 text-blue-700 border-blue-200";
    case "C":
      return "bg-indigo-100 text-indigo-700 border-indigo-200";
    case "D":
      return "bg-amber-100 text-amber-700 border-amber-200";
    case "E":
      return "bg-red-100 text-red-700 border-red-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

function gradePillActive(grade: string): string {
  switch (grade) {
    case "A":
      return "bg-emerald-600 text-white border-emerald-600";
    case "B":
      return "bg-blue-600 text-white border-blue-600";
    case "C":
      return "bg-indigo-600 text-white border-indigo-600";
    case "D":
      return "bg-amber-500 text-white border-amber-500";
    case "E":
      return "bg-red-600 text-white border-red-600";
    default:
      return "bg-slate-800 text-white border-slate-800";
  }
}

function pctColor(pct: number): string {
  if (pct >= 80) return "text-emerald-700";
  if (pct >= 65) return "text-blue-700";
  if (pct >= 50) return "text-indigo-700";
  if (pct >= 35) return "text-amber-700";
  return "text-red-700";
}

type PrintMode = "none" | "patrak" | "report";

export default function ResultsPage() {
  const students = data.students;
  const subjects = data.metadata.subjects;

  const [query, setQuery] = useState("");
  const [gradeFilter, setGradeFilter] = useState<"All" | Grade>("All");
  const [genderFilter, setGenderFilter] = useState<"All" | "કુમાર" | "કન્યા">("All");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [sortBy, setSortBy] = useState<"roll" | "rank">("roll");
  const [selected, setSelected] = useState<StudentPatrakRecord | null>(null);
  const [printMode, setPrintMode] = useState<PrintMode>("none");

  const categories = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => set.add(s.category));
    return Array.from(set);
  }, [students]);

  const stats = useMemo(() => {
    const boys = students.filter((s) => s.gender === "કુમાર").length;
    const girls = students.filter((s) => s.gender === "કન્યા").length;
    const topper = students.reduce((best, s) => (s.grandTotal > best.grandTotal ? s : best), students[0]);
    const dist: Record<Grade, number> = { A: 0, B: 0, C: 0, D: 0, E: 0 };
    students.forEach((s) => {
      const g = s.overallGrade as Grade;
      if (g in dist) dist[g] += 1;
    });
    return { total: students.length, boys, girls, topper, dist };
  }, [students]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = students.filter((s) => {
      const matchesQuery =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.grNumber.toLowerCase().includes(q) ||
        String(s.rollNo) === q ||
        String(s.rollNo).padStart(2, "0") === q;
      const matchesGrade = gradeFilter === "All" || s.overallGrade === gradeFilter;
      const matchesGender = genderFilter === "All" || s.gender === genderFilter;
      const matchesCategory = categoryFilter === "All" || s.category === categoryFilter;
      return matchesQuery && matchesGrade && matchesGender && matchesCategory;
    });
    list = [...list].sort((a, b) => (sortBy === "roll" ? a.rollNo - b.rollNo : a.rank - b.rank));
    return list;
  }, [students, query, gradeFilter, genderFilter, categoryFilter, sortBy]);

  const triggerPrint = (mode: PrintMode) => {
    setPrintMode(mode);
    // allow state to flush before printing
    setTimeout(() => {
      window.print();
      setTimeout(() => setPrintMode("none"), 300);
    }, 150);
  };

  const printStudent = (s: StudentPatrakRecord) => {
    setSelected(s);
    setPrintMode("report");
    setTimeout(() => {
      window.print();
      setTimeout(() => setPrintMode("none"), 300);
    }, 200);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="no-print flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wide text-blue-700 uppercase">
            {data.metadata.documentType} • ધોરણ {data.metadata.standard} • સત્ર {data.metadata.semester}
          </p>
          <h1 className="text-2xl font-bold text-slate-900 mt-1">
            પ્રથમ સત્ર પરિણામ પત્રક - C
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {data.metadata.schoolName}, તા. {data.metadata.taluka}, જિ. {data.metadata.district} • શૈક્ષણિક વર્ષ {data.metadata.academicYear}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Created by ANU Education • Shailendrasinh Rathod
          </p>
        </div>
        <button
          onClick={() => triggerPrint("patrak")}
          className="inline-flex items-center gap-2 self-start rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors shadow-sm"
        >
          <Printer size={16} />
          Print Patrak-C
        </button>
      </div>
      {/* KPI Strip */}
      <section className="no-print grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Users size={14} /> કુલ વિદ્યાર્થીઓ
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{stats.total}</div>
          <div className="mt-1 text-xs text-slate-500">
            કુમાર {stats.boys} • કન્યા {stats.girls}
          </div>
        </div>
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
            <Trophy size={14} /> વર્ગ ટોપર
          </div>
          <div className="mt-2 text-sm font-bold text-emerald-900 leading-snug">
            {stats.topper?.name}
          </div>
          <div className="mt-1 text-xs text-emerald-700">
            {stats.topper?.grandTotal}/700 • {stats.topper?.percentage}% • ગ્રેડ {stats.topper?.overallGrade}
          </div>
        </div>
        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Award size={14} /> ગ્રેડ વિતરણ
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {GRADE_ORDER.map((g) => (
              <div
                key={g}
                className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 ${gradeBadgeClass(g)}`}
              >
                <span className="text-sm font-bold">{g}</span>
                <span className="text-xs font-semibold">{stats.dist[g]}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Toolbar */}
      <section className="no-print space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="નામ, GR.number અથવા Roll No. શોધો..."
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
          </label>
          <button
            onClick={() => setSortBy((s) => (s === "roll" ? "rank" : "roll"))}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowUpDown size={15} />
            {sortBy === "roll" ? "Roll No (1–30)" : "Class Rank (1–30)"}
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-16 text-xs font-semibold text-slate-500">ગ્રેડ:</span>
            {(["All", ...GRADE_ORDER] as const).map((g) => (
              <button
                key={g}
                onClick={() => setGradeFilter(g)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  gradeFilter === g
                    ? gradePillActive(g)
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {g === "All" ? "All" : g}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-16 text-xs font-semibold text-slate-500">જાતિ:</span>
            {(["All", "કુમાર", "કન્યા"] as const).map((g) => (
              <button
                key={g}
                onClick={() => setGenderFilter(g)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  genderFilter === g
                    ? "border-slate-800 bg-slate-800 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {g}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="w-16 text-xs font-semibold text-slate-500">વર્ગ:</span>
            {["All", ...categories].map((c) => (
              <button
                key={c}
                onClick={() => setCategoryFilter(c)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  categoryFilter === c
                    ? "border-slate-800 bg-slate-800 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs text-slate-500">
          {filtered.length} / {students.length} વિદ્યાર્થીઓ દર્શાવાઈ રહ્યા છે
        </p>
      </section>
      {/* Desktop Table */}
      <section className="no-print hidden overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm lg:block print:hidden">
        <div className="overflow-x-auto">
          <table className="patrak-table w-full border-collapse text-left text-xs">
            <thead className="bg-slate-800 text-white">
              <tr>
                <th className="whitespace-nowrap px-2 py-2 font-semibold">Roll</th>
                <th className="whitespace-nowrap px-2 py-2 font-semibold">GR No.</th>
                <th className="min-w-44 px-2 py-2 font-semibold">વિદ્યાર્થીનું નામ</th>
                <th className="whitespace-nowrap px-2 py-2 font-semibold">જાતિ / કક્ષ</th>
                {subjects.map((s) => (
                  <th key={s.key} className="whitespace-nowrap px-2 py-2 text-center font-semibold" title={s.label}>
                    {s.code}
                  </th>
                ))}
                <th className="whitespace-nowrap px-2 py-2 text-center font-semibold">કુલ</th>
                <th className="whitespace-nowrap px-2 py-2 text-center font-semibold">%</th>
                <th className="whitespace-nowrap px-2 py-2 text-center font-semibold">ગ્રેડ</th>
                <th className="whitespace-nowrap px-2 py-2 text-center font-semibold">રેન્ક</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((s) => (
                <tr
                  key={s.grNumber}
                  onClick={() => setSelected(s)}
                  className="cursor-pointer hover:bg-blue-50 transition-colors"
                >
                  <td className="px-2 py-2 font-semibold text-slate-700">{s.rollNo}</td>
                  <td className="px-2 py-2 text-slate-600">{s.grNumber}</td>
                  <td className="px-2 py-2 font-medium text-slate-800">{s.name}</td>
                  <td className="px-2 py-2 text-slate-600">
                    <div>{s.gender}</div>
                    <div className="text-[10px] text-slate-400">{s.category}</div>
                  </td>
                  {subjects.map((sub) => {
                    const score = s.marks[sub.key];
                    return (
                      <td key={sub.key} className="px-1 py-2 text-center">
                        <span className={`inline-flex min-w-9 items-center justify-center rounded border px-1.5 py-0.5 text-[11px] font-semibold ${gradeBadgeClass(score.grade)}`}>
                          {score.total}
                        </span>
                      </td>
                    );
                  })}
                  <td className="px-2 py-2 text-center font-bold text-slate-900">{s.grandTotal}</td>
                  <td className={`px-2 py-2 text-center font-semibold ${pctColor(s.percentage)}`}>{s.percentage}%</td>
                  <td className="px-2 py-2 text-center">
                    <span className={`inline-flex rounded border px-2 py-0.5 text-xs font-bold ${gradeBadgeClass(s.overallGrade)}`}>
                      {s.overallGrade}
                    </span>
                  </td>
                  <td className="px-2 py-2 text-center font-semibold text-slate-700">{s.rank}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={subjects.length + 8} className="px-4 py-10 text-center text-slate-500">
                    કોઈ વિદ્યાર્થી મળ્યો નહીં.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Mobile Cards */}
      <section className="no-print space-y-3 lg:hidden">
        {filtered.map((s) => (
          <button
            key={s.grNumber}
            onClick={() => setSelected(s)}
            className="w-full rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm active:scale-[0.99] transition-transform"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">Roll {s.rollNo}</span>
                  <span className="text-xs text-slate-500">GR {s.grNumber}</span>
                </div>
                <div className="mt-1.5 text-sm font-bold text-slate-900 leading-snug">{s.name}</div>
                <div className="mt-1 text-xs text-slate-500">
                  {s.gender} • {s.category}
                </div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className={`rounded border px-2.5 py-1 text-sm font-bold ${gradeBadgeClass(s.overallGrade)}`}>
                  {s.overallGrade}
                </span>
                <span className="text-xs text-slate-500">Rank {s.rank}</span>
              </div>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
              <div>
                <div className="text-[10px] uppercase tracking-wide text-slate-400">Grand Total</div>
                <div className="text-lg font-bold text-slate-900">
                  {s.grandTotal}<span className="text-xs font-normal text-slate-400">/{data.metadata.totalMaxMarks}</span>
                </div>
              </div>
              <div className={`text-sm font-semibold ${pctColor(s.percentage)}`}>{s.percentage}%</div>
              <span className="text-xs font-medium text-blue-700">વિગતવાર Patrak →</span>
            </div>
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            કોઈ વિદ્યાર્થી મળ્યો નહીં.
          </div>
        )}
      </section>
      {/* Category Summary */}
      <section className="no-print overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-4 py-3">
          <h2 className="text-sm font-bold text-slate-800">પત્રક-C સારાંશ — કક્ષવાર ગ્રેડ વિતરણ</h2>
          <p className="text-xs text-slate-500 mt-0.5">Boys / Girls count across Grades A to E by social category</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-xs">
            <thead className="bg-slate-100 text-slate-700">
              <tr>
                <th className="px-3 py-2 font-bold">કક્ષ</th>
                <th className="px-2 py-2 text-center font-bold">કુમાર</th>
                <th className="px-2 py-2 text-center font-bold">કન્યા</th>
                {GRADE_ORDER.map((g) => (
                  <th key={g} className="px-2 py-2 text-center font-bold">
                    <span className={`inline-flex rounded border px-2 py-0.5 ${gradeBadgeClass(g)}`}>{g}</span>
                    <div className="mt-1 text-[10px] font-normal text-slate-500">B / G / T</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.categorySummary.map((row, idx) => {
                const isTotal = row.category === "કુલ";
                return (
                  <tr key={`${row.category}-${idx}`} className={isTotal ? "bg-slate-50 font-bold" : ""}>
                    <td className="px-3 py-2 font-medium text-slate-800">{row.category}</td>
                    <td className="px-2 py-2 text-center text-slate-700">{row.boys}</td>
                    <td className="px-2 py-2 text-center text-slate-700">{row.girls}</td>
                    {GRADE_ORDER.map((g) => {
                      const cell = row[g];
                      return (
                        <td key={g} className="px-2 py-2 text-center text-slate-700">
                          {cell.boys} / {cell.girls} / <span className="font-bold">{cell.total}</span>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Printable Patrak-C */}
      {printMode === "patrak" && <PrintablePatrak />}

      {/* Individual Modal */}
      {selected && (
        <StudentModal
          student={selected}
          subjects={subjects}
          onClose={() => setSelected(null)}
          onPrint={() => triggerPrint("report")}
          isPrintingReport={printMode === "report"}
          schoolName={data.metadata.schoolName}
          taluka={data.metadata.taluka}
          district={data.metadata.district}
        />
      )}
    </div>
  );
}
function PrintablePatrak() {
  const subjects = data.metadata.subjects;
  const students = [...data.students].sort((a, b) => a.rollNo - b.rollNo);
  return (
    <div className="print-only print-landscape bg-white text-black">
      <div className="text-center mb-2">
        <h1 className="text-lg font-bold">{data.metadata.schoolName}</h1>
        <p className="text-xs">તા. {data.metadata.taluka}, જિ. {data.metadata.district}</p>
        <p className="text-sm font-semibold mt-1">
          પ્રથમ સત્ર પરિણામ {data.metadata.documentType} — ધોરણ {data.metadata.standard} ({data.metadata.academicYear})
        </p>
      </div>
      <table className="patrak-table w-full border-collapse border border-black text-[9px]">
        <thead>
          <tr className="bg-gray-100">
            <th className="border border-black px-1 py-1">ક્રમાંક</th>
            <th className="border border-black px-1 py-1">GR</th>
            <th className="border border-black px-1 py-1 text-left min-w-32">વિદ્યાર્થીનું નામ</th>
            <th className="border border-black px-1 py-1">જાતિ</th>
            <th className="border border-black px-1 py-1">કક્ષ</th>
            {subjects.map((sub) => (
              <th key={sub.key} className="border border-black px-1 py-1">{sub.code}</th>
            ))}
            <th className="border border-black px-1 py-1">કુલ</th>
            <th className="border border-black px-1 py-1">%</th>
            <th className="border border-black px-1 py-1">ગ્રેડ</th>
            <th className="border border-black px-1 py-1">રેન્ક</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.grNumber}>
              <td className="border border-black px-1 py-0.5 text-center">{s.rollNo}</td>
              <td className="border border-black px-1 py-0.5 text-center">{s.grNumber}</td>
              <td className="border border-black px-1 py-0.5">{s.name}</td>
              <td className="border border-black px-1 py-0.5 text-center">{s.gender === "કુમાર" ? "કુમાર" : "કન્યા"}</td>
              <td className="border border-black px-1 py-0.5 text-center">{s.category}</td>
              {subjects.map((sub) => (
                <td key={sub.key} className="border border-black px-1 py-0.5 text-center">
                  {s.marks[sub.key].total}
                </td>
              ))}
              <td className="border border-black px-1 py-0.5 text-center font-bold">{s.grandTotal}</td>
              <td className="border border-black px-1 py-0.5 text-center">{s.percentage}</td>
              <td className="border border-black px-1 py-0.5 text-center font-bold">{s.overallGrade}</td>
              <td className="border border-black px-1 py-0.5 text-center">{s.rank}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-3">
        <p className="text-[10px] font-semibold mb-1">કક્ષવાર ગ્રેડ સારાંશ:</p>
        <table className="w-full border-collapse border border-black text-[9px]">
          <thead>
            <tr className="bg-gray-100">
              <th className="border border-black px-1 py-0.5">કક્ષ</th>
              <th className="border border-black px-1 py-0.5">કુમાર</th>
              <th className="border border-black px-1 py-0.5">કન્યા</th>
              {GRADE_ORDER.map((g) => (
                <th key={g} className="border border-black px-1 py-0.5">{g} (B/G/T)</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.categorySummary.map((row, i) => (
              <tr key={`${row.category}-${i}`}>
                <td className="border border-black px-1 py-0.5">{row.category}</td>
                <td className="border border-black px-1 py-0.5 text-center">{row.boys}</td>
                <td className="border border-black px-1 py-0.5 text-center">{row.girls}</td>
                {GRADE_ORDER.map((g) => (
                  <td key={g} className="border border-black px-1 py-0.5 text-center">
                    {row[g].boys}/{row[g].girls}/{row[g].total}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 flex justify-between text-[10px] px-4">
        <div className="text-center">
          <div className="border-t border-black pt-1 min-w-32">વિષય શિક્ષક / વર્ગ શિક્ષકની સહી</div>
        </div>
        <div className="text-center">
          <div className="border-t border-black pt-1 min-w-32">આચાર્યશ્રીની સહી</div>
        </div>
      </div>
      <p className="mt-4 text-center text-[9px] text-gray-600">Created by ANU Education • Shailendrasinh Rathod</p>
    </div>
  );
}
interface StudentModalProps {
  student: StudentPatrakRecord;
  subjects: SubjectMeta[];
  onClose: () => void;
  onPrint: () => void;
  isPrintingReport: boolean;
  schoolName: string;
  taluka: string;
  district: string;
}

function StudentModal({
  student,
  subjects,
  onClose,
  onPrint,
  isPrintingReport,
  schoolName,
  taluka,
  district,
}: StudentModalProps) {
  if (isPrintingReport) {
    return <PrintableReport student={student} subjects={subjects} schoolName={schoolName} taluka={taluka} district={district} />;
  }

  return (
    <div className="no-print fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center" onClick={onClose}>
      <div
        className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl bg-white shadow-xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between border-b border-slate-200 bg-white px-5 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">Individual Student Pragati Patrak</p>
            <h2 className="mt-1 text-lg font-bold text-slate-900">{student.name}</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Roll {student.rollNo} • GR {student.grNumber} • {student.gender} • {student.category}
            </p>
          </div>
          <button onClick={onClose} className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-5 p-5">
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg bg-slate-100 p-3 text-center">
              <div className="text-[11px] text-slate-500">કુલ ગુણ</div>
              <div className="text-lg font-bold text-slate-900">{student.grandTotal}/700</div>
            </div>
            <div className="rounded-lg bg-slate-100 p-3 text-center">
              <div className="text-[11px] text-slate-500">ટકાવારી</div>
              <div className={`text-lg font-bold ${pctColor(student.percentage)}`}>{student.percentage}%</div>
            </div>
            <div className="rounded-lg bg-slate-100 p-3 text-center">
              <div className="text-[11px] text-slate-500">ગ્રેડ / રેન્ક</div>
              <div className="text-lg font-bold text-slate-900">{student.overallGrade} / {student.rank}</div>
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-bold text-slate-800">વિષયવાર પ્રગતિ પત્રક (3-ભાગ વિવરણ)</h3>
            <div className="space-y-2">
              {subjects.map((sub) => {
                const m = student.marks[sub.key];
                return (
                  <div key={sub.key} className="rounded-lg border border-slate-200 p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-800">{sub.label} <span className="text-xs text-slate-400">({sub.code})</span></span>
                      <span className={`rounded border px-2 py-0.5 text-xs font-bold ${gradeBadgeClass(m.grade)}`}>ગ્રેડ {m.grade}</span>
                    </div>
                    <div className="grid grid-cols-5 gap-1 text-center text-[11px]">
                      <div className="rounded bg-slate-50 p-1.5">
                        <div className="text-slate-500">ત્રિમાસિ� 40</div>
                        <div className="font-bold text-slate-800">{m.trimasik}</div>
                      </div>
                      <div className="rounded bg-slate-50 p-1.5">
                        <div className="text-slate-500">સત્રાંત 40</div>
                        <div className="font-bold text-slate-800">{m.satrant}</div>
                      </div>
                      <div className="rounded bg-slate-50 p-1.5">
                        <div className="text-slate-500">સ્વઅધ્યયન 20</div>
                        <div className="font-bold text-slate-800">{m.swadhyay}</div>
                      </div>
                      <div className="rounded bg-blue-50 p-1.5">
                        <div className="text-blue-600">કુલ 100</div>
                        <div className="font-bold text-blue-800">{m.total}</div>
                      </div>
                      <div className="rounded bg-emerald-50 p-1.5">
                        <div className="text-emerald-600">ગ્રેડ</div>
                        <div className="font-bold text-emerald-800">{m.grade}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <button
            onClick={onPrint}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800"
          >
            <Printer size={16} />
            Print Report Card
          </button>
        </div>
      </div>
    </div>
  );
}
function PrintableReport({
  student,
  subjects,
  schoolName,
  taluka,
  district,
}: {
  student: StudentPatrakRecord;
  subjects: SubjectMeta[];
  schoolName: string;
  taluka: string;
  district: string;
}) {
  return (
    <div className="print-only bg-white text-black p-2">
      <div className="text-center border-b-2 border-black pb-2 mb-3">
        <h1 className="text-xl font-bold">{schoolName}</h1>
        <p className="text-xs">તા. {taluka}, જિ. {district}</p>
        <p className="text-sm font-semibold mt-1">વિદ્યાર્થી પ્રગતિ પત્રક (Student Progress Report)</p>
        <p className="text-xs">ધોરણ: 7 • સત્ર: 1 • શૈક્ષણિક વર્ષ: 2026-27</p>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs mb-3 border border-black p-2">
        <div><span className="font-semibold">વિદ્યાર્થીનું નામ:</span> {student.name}</div>
        <div><span className="font-semibold">રોલ નંબર:</span> {student.rollNo}</div>
        <div><span className="font-semibold">GR નંબર:</span> {student.grNumber}</div>
        <div><span className="font-semibold">જન્મ તારીખ:</span> {student.dob}</div>
        <div><span className="font-semibold">જાતિ:</span> {student.gender}</div>
        <div><span className="font-semibold">કક્ષ:</span> {student.category}</div>
      </div>

      <table className="w-full border-collapse border border-black text-[10px] mb-3">
        <thead>
          <tr className="bg-gray-100">
            <th className="border border-black px-1 py-1 text-left">વિષય</th>
            <th className="border border-black px-1 py-1">ત્રિમાસિક (40)</th>
            <th className="border border-black px-1 py-1">સત્રાંત (40)</th>
            <th className="border border-black px-1 py-1">સ્વઅધ્યયન (20)</th>
            <th className="border border-black px-1 py-1">કુલ (100)</th>
            <th className="border border-black px-1 py-1">ગ્રેડ</th>
          </tr>
        </thead>
        <tbody>
          {subjects.map((sub) => {
            const m = student.marks[sub.key];
            return (
              <tr key={sub.key}>
                <td className="border border-black px-1 py-1 font-medium">{sub.label}</td>
                <td className="border border-black px-1 py-1 text-center">{m.trimasik}</td>
                <td className="border border-black px-1 py-1 text-center">{m.satrant}</td>
                <td className="border border-black px-1 py-1 text-center">{m.swadhyay}</td>
                <td className="border border-black px-1 py-1 text-center font-bold">{m.total}</td>
                <td className="border border-black px-1 py-1 text-center font-bold">{m.grade}</td>
              </tr>
            );
          })}
          <tr className="bg-gray-50 font-bold">
            <td className="border border-black px-1 py-1">કુલ</td>
            <td className="border border-black px-1 py-1 text-center">-</td>
            <td className="border border-black px-1 py-1 text-center">-</td>
            <td className="border border-black px-1 py-1 text-center">-</td>
            <td className="border border-black px-1 py-1 text-center">{student.grandTotal} / 700</td>
            <td className="border border-black px-1 py-1 text-center">{student.overallGrade}</td>
          </tr>
        </tbody>
      </table>

      <div className="flex gap-6 text-xs mb-6">
        <div><span className="font-semibold">ટકાવારી:</span> {student.percentage}%</div>
        <div><span className="font-semibold">એકંદર ગ્રેડ:</span> {student.overallGrade}</div>
        <div><span className="font-semibold">વર્ગ ક્રમાંક:</span> {student.rank} / 30</div>
      </div>

      <div className="mt-10 flex justify-between text-[10px] px-4">
        <div className="text-center">
          <div className="border-t border-black pt-1 min-w-32">વિષય શિક્ષક / વર્ગ શિક્ષકની સહી</div>
        </div>
        <div className="text-center">
          <div className="border-t border-black pt-1 min-w-32">આચાર્યશ્રીની સહી</div>
        </div>
      </div>
      <p className="mt-6 text-center text-[9px] text-gray-600">Created by ANU Education • Shailendrasinh Rathod</p>
    </div>
  );
}
