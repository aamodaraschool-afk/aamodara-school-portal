"use client";

import { useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  GraduationCap,
  ClipboardList,
  Percent,
} from "lucide-react";
import { mockStudents, getAttendanceSummary } from "@/lib/mockData";
import { mockTeachers } from "@/lib/mockData";

export default function DashboardPage() {
  const today = new Date().toISOString().split("T")[0];
  const todaySummary = getAttendanceSummary(today);

  const totalStudents = mockStudents.length;
  const totalTeachers = mockTeachers.length;
  const boys = mockStudents.filter((s) => s.gender === "M").length;
  const girls = mockStudents.filter((s) => s.gender === "F").length;

  const totalPresent = todaySummary.reduce((s, d) => s + d.present, 0);
  const totalEnrolled = todaySummary.reduce((s, d) => s + d.totalEnrolled, 0);
  const attendancePct =
    totalEnrolled > 0 ? Math.round((totalPresent / totalEnrolled) * 100) : 0;

  const kpis = [
    {
      label: "Total Students",
      value: totalStudents,
      icon: Users,
      color: "bg-blue-500",
    },
    {
      label: "Total Teachers",
      value: totalTeachers,
      icon: GraduationCap,
      color: "bg-emerald-500",
    },
    {
      label: "Today's Attendance",
      value: `${attendancePct}%`,
      icon: Percent,
      color: "bg-violet-500",
    },
    {
      label: "Boys / Girls",
      value: `${boys} / ${girls}`,
      icon: UserCheck,
      color: "bg-amber-500",
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Dashboard</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4 shadow-sm"
          >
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
        <a
          href="/attendance"
          className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors"
        >
          <ClipboardList size={16} />
          Quick Roll-Call
        </a>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="font-semibold text-slate-700">
            Class-wise Today&apos;s Attendance
          </h3>
        </div>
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
              <tr
                key={`${row.standard}-${row.division}`}
                className="border-t border-slate-100 hover:bg-slate-50 transition-colors"
              >
                <td className="px-5 py-3 font-medium text-slate-700">
                  Std {row.standard} — Div {row.division}
                </td>
                <td className="px-5 py-3">{row.totalEnrolled}</td>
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
                <td className="px-5 py-3 text-amber-600 font-medium">
                  {row.leave}
                </td>
                <td className="px-5 py-3 text-orange-500 font-medium">
                  {row.halfDay}
                </td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-20 bg-slate-200 rounded-full h-2">
                      <div
                        className="bg-emerald-500 h-2 rounded-full transition-all"
                        style={{ width: `${row.percentage}%` }}
                      />
                    </div>
                    <span className="font-semibold text-slate-700">
                      {row.percentage}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
