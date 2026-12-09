"use client";

import { useEffect, useMemo, useState } from "react";
import { UserCheck, UserX, Clock, CheckCircle2, Save, Users, Percent } from "lucide-react";
import { INITIAL_STUDENTS, CLASS_OPTIONS, getShortClassLabel } from "@/lib/mockData";
import type { AttendanceStatus } from "@/lib/schemas/attendance";

export default function AttendancePage() {
  const today = new Date().toISOString().split("T")[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedStd, setSelectedStd] = useState(0); // default Balvatika

  const classStudents = useMemo(
    () => INITIAL_STUDENTS.filter((s) => s.standard === selectedStd).sort((a, b) => a.rollNumber - b.rollNumber),
    [selectedStd]
  );

  const [statuses, setStatuses] = useState<Record<string, AttendanceStatus>>({});

  useEffect(() => {
    const init: Record<string, AttendanceStatus> = {};
    classStudents.forEach((s) => {
      init[s.id] = "Present";
    });
    setStatuses(init);
  }, [classStudents]);

  const toggleStatus = (studentId: string) => {
    setStatuses((prev) => {
      const current = prev[studentId] ?? "Present";
      const next: AttendanceStatus = current === "Present" ? "Absent" : current === "Absent" ? "Leave" : current === "Leave" ? "Half Day" : "Present";
      return { ...prev, [studentId]: next };
    });
  };

  const markAllPresent = () => {
    const all: Record<string, AttendanceStatus> = {};
    classStudents.forEach((s) => (all[s.id] = "Present"));
    setStatuses(all);
  };

  const stats = useMemo(() => {
    const total = classStudents.length;
    const present = Object.values(statuses).filter((v) => v === "Present").length;
    const absent = Object.values(statuses).filter((v) => v === "Absent").length;
    const leave = Object.values(statuses).filter((v) => v === "Leave").length;
    const halfDay = Object.values(statuses).filter((v) => v === "Half Day").length;
    const pct = total > 0 ? Math.round((present / total) * 100) : 0;
    return { total, present, absent, leave, halfDay, pct };
  }, [classStudents, statuses]);

  const statusColor = (s: AttendanceStatus) => {
    switch (s) {
      case "Present": return "bg-emerald-500 text-white";
      case "Absent": return "bg-red-500 text-white";
      case "Leave": return "bg-amber-500 text-white";
      case "Half Day": return "bg-orange-400 text-white";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Daily Attendance Register</h2>
        <p className="text-sm text-slate-500 mt-1">Real 2026-27 roster • {getShortClassLabel(selectedStd)} • {classStudents.length} students</p>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Date</label>
          <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="px-3 py-2 text-sm border border-slate-200 rounded-lg" />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Class</label>
          <select value={selectedStd} onChange={(e) => setSelectedStd(Number(e.target.value))} className="px-3 py-2 text-sm border border-slate-200 rounded-lg">
            {CLASS_OPTIONS.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <Users size={20} className="text-slate-500" />
          <div><p className="text-xs text-slate-500">Enrolled</p><p className="text-xl font-bold">{stats.total}</p></div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <UserCheck size={20} className="text-emerald-500" />
          <div><p className="text-xs text-slate-500">Present</p><p className="text-xl font-bold text-emerald-600">{stats.present}</p></div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <UserX size={20} className="text-red-500" />
          <div><p className="text-xs text-slate-500">Absent</p><p className="text-xl font-bold text-red-600">{stats.absent}</p></div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <Clock size={20} className="text-amber-500" />
          <div><p className="text-xs text-slate-500">Leave / Half</p><p className="text-xl font-bold text-amber-600">{stats.leave + stats.halfDay}</p></div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3">
          <Percent size={20} className="text-violet-500" />
          <div><p className="text-xs text-slate-500">Attendance %</p><p className="text-xl font-bold text-violet-600">{stats.pct}%</p></div>
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={markAllPresent} className="inline-flex items-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors">
          <CheckCircle2 size={16} /> Mark All Present
        </button>
        <button className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors" onClick={() => {}}>
          <Save size={16} /> Submit Attendance
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-left text-slate-600">
                <th className="px-4 py-3 font-medium">#</th>
                <th className="px-4 py-3 font-medium">Roll</th>
                <th className="px-4 py-3 font-medium">Student PEN</th>
                <th className="px-4 py-3 font-medium">Student Name</th>
                <th className="px-4 py-3 font-medium">Father Name</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {classStudents.map((s, i) => (
                <tr key={s.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-400">{i + 1}</td>
                  <td className="px-4 py-3 font-semibold text-slate-700">{s.rollNumber}</td>
                  <td className="px-4 py-3 font-mono text-xs font-semibold">{s.studentPen}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">{s.fullName}</td>
                  <td className="px-4 py-3 text-slate-600">{s.fatherName}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleStatus(s.id)} className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all hover:opacity-80 ${statusColor(statuses[s.id] ?? "Present")}`}>
                      {statuses[s.id] ?? "Present"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
