"use client";

import { useEffect, useMemo, useState } from "react";
import { BookOpen, Calculator, Award } from "lucide-react";
import { INITIAL_STUDENTS, CLASS_OPTIONS, getShortClassLabel, getGrade } from "@/lib/mockData";

const examTypes = ["PAT", "Quarterly", "Semester"] as const;
type ExamType = (typeof examTypes)[number];
const totalMarksMap: Record<ExamType, number> = { PAT: 25, Quarterly: 50, Semester: 100 };
const SUBJECTS = ["Gujarati", "Maths", "Science", "Social Science", "Hindi", "English"];

const gradeColor = (g: string) => {
  if (g.startsWith("A")) return "bg-emerald-100 text-emerald-700";
  if (g.startsWith("B")) return "bg-blue-100 text-blue-700";
  if (g.startsWith("C")) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
};

export default function ExamsPage() {
  const [selectedStd, setSelectedStd] = useState(7);
  const [selectedSubject, setSelectedSubject] = useState("Maths");
  const [selectedExam, setSelectedExam] = useState<ExamType>("Quarterly");
  const [marks, setMarks] = useState<Record<string, number>>({});

  const totalMarks = totalMarksMap[selectedExam];

  const classStudents = useMemo(
    () => INITIAL_STUDENTS.filter((s) => s.standard === selectedStd).sort((a, b) => a.rollNumber - b.rollNumber),
    [selectedStd]
  );

  useEffect(() => {
    const init: Record<string, number> = {};
    // deterministic starting marks so the sheet feels populated but editable
    classStudents.forEach((s, idx) => {
      const base = (s.rollNumber * 7 + idx * 3 + selectedSubject.length * 5 + selectedStd * 2) % totalMarks;
      const val = Math.max(0, Math.min(totalMarks, Math.round(totalMarks * 0.45 + (base / Math.max(1, totalMarks)) * totalMarks * 0.45)));
      init[s.id] = val;
    });
    setMarks(init);
  }, [classStudents, selectedSubject, selectedExam, totalMarks, selectedStd]);

  const setMark = (studentId: string, value: string) => {
    const num = Number(value);
    if (Number.isNaN(num) || num < 0 || num > totalMarks) return;
    setMarks((prev) => ({ ...prev, [studentId]: num }));
  };

  const stats = useMemo(() => {
    const values = classStudents.map((s) => marks[s.id] ?? 0);
    const total = values.length;
    const sum = values.reduce((a, b) => a + b, 0);
    const avg = total > 0 ? Math.round((sum / (total * totalMarks)) * 100) : 0;
    const highest = total > 0 ? Math.max(...values) : 0;
    const passCount = values.filter((v) => Math.round((v / totalMarks) * 100) >= 33).length;
    const passRate = total > 0 ? Math.round((passCount / total) * 100) : 0;
    return { total, avg, highest, passRate };
  }, [classStudents, marks, totalMarks]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Academic Kasoti & Marksheet</h2>
        <p className="text-sm text-slate-500 mt-1">Real 2026-27 roster • {getShortClassLabel(selectedStd)} • {classStudents.length} students</p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Class</label>
          <select value={selectedStd} onChange={(e) => setSelectedStd(Number(e.target.value))} className="px-3 py-2 text-sm border border-slate-200 rounded-lg">
            {CLASS_OPTIONS.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Subject</label>
          <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-lg">
            {SUBJECTS.map((sub) => <option key={sub}>{sub}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Exam Type</label>
          <select value={selectedExam} onChange={(e) => setSelectedExam(e.target.value as ExamType)} className="px-3 py-2 text-sm border border-slate-200 rounded-lg">
            <option value="PAT">PAT (Ekayam Kasoti) — /25</option>
            <option value="Quarterly">Quarterly (Trimasik) — /50</option>
            <option value="Semester">Semester — /100</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <BookOpen size={20} className="text-slate-500" />
          <div><p className="text-xs text-slate-500">Total Students</p><p className="text-xl font-bold">{stats.total}</p></div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <Calculator size={20} className="text-violet-500" />
          <div><p className="text-xs text-slate-500">Average %</p><p className="text-xl font-bold text-violet-600">{stats.avg}%</p></div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <Award size={20} className="text-amber-500" />
          <div><p className="text-xs text-slate-500">Highest Score</p><p className="text-xl font-bold text-amber-600">{stats.highest}/{totalMarks}</p></div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <BookOpen size={20} className="text-emerald-500" />
          <div><p className="text-xs text-slate-500">Pass Rate</p><p className="text-xl font-bold text-emerald-600">{stats.passRate}%</p></div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-700">
            {selectedExam === "PAT" ? "Periodic Assessment Test" : selectedExam === "Quarterly" ? "Quarterly Exam (Trimasik)" : "Semester Exam"} — {selectedSubject} (out of {totalMarks})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-left text-slate-600">
                <th className="px-4 py-3 font-medium">#</th>
                <th className="px-4 py-3 font-medium">Roll</th>
                <th className="px-4 py-3 font-medium">Student PEN</th>
                <th className="px-4 py-3 font-medium">Student Name</th>
                <th className="px-4 py-3 font-medium">Marks ({totalMarks})</th>
                <th className="px-4 py-3 font-medium">Percentage</th>
                <th className="px-4 py-3 font-medium">Grade</th>
              </tr>
            </thead>
            <tbody>
              {classStudents.map((s, i) => {
                const obtained = marks[s.id] ?? 0;
                const pct = Math.round((obtained / totalMarks) * 100);
                const grade = getGrade(pct);
                return (
                  <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50">
                    <td className="px-4 py-3 text-slate-400">{i + 1}</td>
                    <td className="px-4 py-3 font-semibold text-slate-700">{s.rollNumber}</td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold">{s.studentPen}</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{s.fullName}</td>
                    <td className="px-4 py-3">
                      <input type="number" min={0} max={totalMarks} value={obtained} onChange={(e) => setMark(s.id, e.target.value)} className="w-20 px-2 py-1 text-sm border border-slate-200 rounded-md text-center" />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-200 rounded-full h-1.5">
                          <div className="bg-violet-500 h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="text-xs font-medium">{pct}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${gradeColor(grade)}`}>{grade}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
