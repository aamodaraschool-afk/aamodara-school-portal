"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Users, GraduationCap, UserCheck, UserX, ClipboardList, Percent } from "lucide-react";
import { INITIAL_STUDENTS, getAttendanceSummary, getShortClassLabel, mockTeachers } from "@/lib/mockData";

export default function DashboardPage() {
  const today = new Date().toISOString().split("T")[0];
  const todaySummary = useMemo(() => getAttendanceSummary(today), [today]);

  const totalStudents = INITIAL_STUDENTS.length;
  const boys = INITIAL_STUDENTS.filter((s) => s.gender === "Male").length;
  const girls = INITIAL_STUDENTS.filter((s) => s.gender === "Female").length;
  const totalTeachers = mockTeachers.length;

  const totalPresent = todaySummary.reduce((s, d) => s + d.present, 0);
  const totalEnrolled = todaySummary.reduce((s, d) => s + d.totalEnrolled, 0);
  const attendancePct = totalEnrolled > 0 ? Math.round((totalPresent / totalEnrolled) * 100) : 0;

  const kpis = [
    { label: "Total Enrolled", value: totalStudents, icon: Users, color: "bg-blue-600" },
    { label: "Boys / Girls", value: `${boys} / ${girls}`, icon: UserCheck, color: "bg-emerald-600" },
    { label: "Today's Attendance", value: `${attendancePct}%`, icon: Percent, color: "bg-violet-600" },
    { label: "Total Teachers", value: totalTeachers, icon: GraduationCap, color: "bg-amber-500" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">Executive Dashboard</h2>
        <p className="text-sm text-slate-500 mt-1">Shree Aamodara Primary School • UDISE: 24270500301 • 2026-27</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm">
            <div className={`${kpi.color} text-white p-3 rounded-lg`}>
              <kpi.icon size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">{kpi.label}</p>
              <p className="text-2xl font-bold text-slate-800">{kpi.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <Link
          href="/attendance"
          className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors"
        >
          <ClipboardList size={16} />
          Quick Roll-Call
        </Link>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-semibold text-slate-700">Class-wise Strength &amp; Daily Muster</h3>
          <span className="text-xs text-slate-500">Balvatika–Std 8 (2026-27)</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-left text-slate-600">
                <th className="px-5 py-3 font-medium">Class</th>
                <th className="px-5 py-3 font-medium">Enrolled</th>
                <th className="px-5 py-3 font-medium">Present</th>
                <th className="px-5 py-3 font-medium">Absent</th>
                <th className="px-5 py-3 font-medium">Leave</th>
                <th className="px-5 py-3 font-medium">Half Day</th>
                <th className="px-5 py-3 font-medium">Attendance %</th>
              </tr>
            </thead>
            <tbody>
              {todaySummary.map((row) => (
                <tr key={`${row.standard}-${row.division}`} className="border-t border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className="px-5 py-3 font-medium text-slate-700">{getShortClassLabel(row.standard)}</td>
                  <td className="px-5 py-3 font-semibold text-slate-800">{row.totalEnrolled}</td>
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                      <UserCheck size={14} />
                      {row.present}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center gap-1 text-red-600 font-medium">
                      <UserX size={14} />
                      {row.absent}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-amber-600 font-medium">{row.leave}</td>
                  <td className="px-5 py-3 text-orange-500 font-medium">{row.halfDay}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 bg-slate-200 rounded-full h-2">
                        <div className="bg-emerald-500 h-2 rounded-full transition-all" style={{ width: `${row.percentage}%` }} />
                      </div>
                      <span className="font-semibold text-slate-700">{row.percentage}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold text-slate-800">
                <td className="px-5 py-3">Total</td>
                <td className="px-5 py-3">{totalEnrolled}</td>
                <td className="px-5 py-3 text-emerald-700">{totalPresent}</td>
                <td className="px-5 py-3 text-red-700">{todaySummary.reduce((s, d) => s + d.absent, 0)}</td>
                <td className="px-5 py-3 text-amber-700">{todaySummary.reduce((s, d) => s + d.leave, 0)}</td>
                <td className="px-5 py-3 text-orange-600">{todaySummary.reduce((s, d) => s + d.halfDay, 0)}</td>
                <td className="px-5 py-3">{attendancePct}%</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
