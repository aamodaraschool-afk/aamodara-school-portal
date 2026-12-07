"use client";

import { useState, useMemo } from "react";
import { BookOpen, Calculator, Award } from "lucide-react";
import { mockStudents, mockExamResults } from "@/lib/mockData";
import type { ExamResult } from "@/lib/schemas/exam";

const examTypes = ["PAT", "Quarterly", "Semester"] as const;
const totalMarksMap: Record<string, number> = {
  PAT: 25,
  Quarterly: 50,
  Semester: 100,
};
const subjects7 = ["Maths", "Science"];

function getGrade(pct: number): string {
  if (pct >= 91) return "A1";
  if (pct >= 81) return "A2";
  if (pct >= 71) return "B1";
  if (pct >= 61) return "B2";
  if (pct >= 51) return "C1";
  if (pct >= 41) return "C2";
  if (pct >= 33) return "D";
  return "E";
}

const gradeColor = (g: string) => {
  if (g.startsWith("A")) return "bg-emerald-100 text-emerald-700";
  if (g.startsWith("B")) return "bg-blue-100 text-blue-700";
  if (g.startsWith("C")) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
};

export default function ExamsPage() {
  const [selectedStd, setSelectedStd] = useState(7);
  const [selectedSubject, setSelectedSubject] = useState("Maths");
  const [selectedExam, setSelectedExam] = useState<"PAT" | "Quarterly" | "Semester">("Quarterly");

  const totalMarks = totalMarksMap[selectedExam];

  const classStudents = useMemo(
    () => mockStudents.filter((s) => s.standard === selectedStd),
    [selectedStd]
  );

  const [marks, setMarks] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    classStudents.forEach((s) => {
      const existing = mockExamResults.find(
        (r) =>
          r.studentId === s.id &&
          r.subject === selectedSubject &&
          r.examType === selectedExam
      );
      init[s.id] = existing?.obtainedMarks ?? 0;
    });
    return init;
  });

  const setMark = (studentId: string, value: string) => {
    const num = Number(value);
    if (isNaN(num) || num < 0 || num > totalMarks) return;
    setMarks((prev) => ({ ...prev, [studentId]: num }));
  };

  const getStats = () => {
    const values = Object.values(marks);
    const total = values.length;
    const avg = total > 0 ? Math.round(values.reduce((a, b) => a + b, 0) / total * 100 / totalMarks) : 0;
    const highest = total > 0 ? Math.max(...values) : 0;
    const passCount = values.filter((v) => Math.round((v / totalMarks) * 100) >= 33).length;
    const passRate = total > 0 ? Math.round((passCount / total) * 100) : 0;
    return { total, avg, highest, passRate };
  };

  const stats = getStats();

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">
        Academic Kasoti & Marksheet
      </h2>

      <div className="flex flex-wrap items-center gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Standard
          </label>
          <select
            value={selectedStd}
            onChange={(e) => setSelectedStd(Number(e.target.value))}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
          >
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <option key={n} value={n}>
                Standard {n}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Subject
          </label>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
          >
            {["Gujarati", "Maths", "Science", "Social Science", "Hindi", "English"].map((sub) => (
              <option key={sub}>{sub}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Exam Type
          </label>
          <select
            value={selectedExam}
            onChange={(e) => setSelectedExam(e.target.value as "PAT" | "Quarterly" | "Semester")}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
          >
            <option value="PAT">PAT (Ekayam Kasoti) — /25</option>
            <option value="Quarterly">Quarterly (Trimasik) — /50</option>
            <option value="Semester">Semester — /100</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <BookOpen size={20} className="text-slate-500" />
          <div>
            <p className="text-xs text-slate-500">Total Students</p>
            <p className="text-xl font-bold">{stats.total}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <Calculator size={20} className="text-violet-500" />
          <div>
            <p className="text-xs text-slate-500">Average %</p>
            <p className="text-xl font-bold text-violet-600">{stats.avg}%</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <Award size={20} className="text-amber-500" />
          <div>
            <p className="text-xs text-slate-500">Highest Score</p>
            <p className="text-xl font-bold text-amber-600">
              {stats.highest}/{totalMarks}
            </p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <BookOpen size={20} className="text-emerald-500" />
          <div>
            <p className="text-xs text-slate-500">Pass Rate</p>
            <p className="text-xl font-bold text-emerald-600">{stats.passRate}%</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-700">
            {selectedExam === "PAT"
              ? "Periodic Assessment Test"
              : selectedExam === "Quarterly"
              ? "Quarterly Exam (Trimasik)"
              : "Semester Exam"}{" "}
            — {selectedSubject} (out of {totalMarks})
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-left text-slate-600">
                <th className="px-4 py-3 font-medium">#</th>
                <th className="px-4 py-3 font-medium">GR No</th>
                <th className="px-4 py-3 font-medium">Student Name</th>
                <th className="px-4 py-3 font-medium">Roll No</th>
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
                  <tr
                    key={s.id}
                    className="border-t border-slate-100 hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-4 py-3 text-slate-400">{i + 1}</td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold">
                      {s.grNumber}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-800">
                      {s.name}
                    </td>
                    <td className="px-4 py-3">{s.rollNo}</td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min={0}
                        max={totalMarks}
                        value={obtained}
                        onChange={(e) => setMark(s.id, e.target.value)}
                        className="w-20 px-2 py-1 text-sm border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-slate-300 text-center"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-slate-200 rounded-full h-1.5">
                          <div
                            className="bg-violet-500 h-1.5 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium">{pct}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${gradeColor(
                          grade
                        )}`}
                      >
                        {grade}
                      </span>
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
