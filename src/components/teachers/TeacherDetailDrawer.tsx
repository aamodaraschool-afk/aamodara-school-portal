"use client";

import { useState } from "react";
import { X, Phone, Mail, BookOpen, CheckCircle2 } from "lucide-react";
import type { Teacher } from "@/types";
import { mockStudents } from "@/lib/mockData";

const statusBadge = (status: Teacher["status"]) => {
  switch (status) {
    case "ACTIVE":
      return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    case "ON_LEAVE":
      return "bg-amber-50 text-amber-700 border border-amber-200";
    case "DEPUTATION":
      return "bg-blue-50 text-blue-700 border border-blue-200";
    case "RETIRED":
      return "bg-slate-100 text-slate-500 border border-slate-200";
  }
};

const statusLabel = (s: Teacher["status"]) => {
  switch (s) {
    case "ACTIVE": return "Active";
    case "ON_LEAVE": return "On Leave";
    case "DEPUTATION": return "Deputation";
    case "RETIRED": return "Retired";
  }
};

function getInitials(name: string): string {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

const timetableSlots: Array<{ period: string; time: string }> = [
  { period: "Period 1", time: "08:00 - 08:45" },
  { period: "Period 2", time: "08:45 - 09:30" },
  { period: "Period 3", time: "09:30 - 10:15" },
  { period: "Period 4", time: "10:30 - 11:15" },
  { period: "Period 5", time: "11:15 - 12:00" },
  { period: "Period 6", time: "12:45 - 01:30" },
  { period: "Period 7", time: "01:30 - 02:15" },
  { period: "Period 8", time: "02:15 - 03:00" },
];

const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface TeacherDetailDrawerProps {
  open: boolean;
  teacher: Teacher | null;
  onClose: () => void;
}

export default function TeacherDetailDrawer({
  open,
  teacher,
  onClose,
}: TeacherDetailDrawerProps) {
  const [referenceDate] = useState(() => Date.now());
  if (!open || !teacher) return null;

  const classStudents =
    teacher.assignedStandard && teacher.assignedDivision
      ? mockStudents.filter(
          (s) =>
            s.standard === teacher.assignedStandard &&
            s.division === teacher.assignedDivision
        )
      : [];

  const yearsOfService = Math.max(
    0,
    Math.floor(
      (referenceDate - new Date(teacher.joiningDate).getTime()) /
        (365.25 * 24 * 60 * 60 * 1000)
    )
  );

  return (
    <>
      <div
        className="fixed inset-0 bg-black/30 z-40"
        onClick={onClose}
      />

      <div className="fixed top-0 right-0 h-full w-full max-w-xl bg-white shadow-2xl z-50 overflow-y-auto">
        <div className="sticky top-0 bg-white flex items-center justify-between px-6 py-4 border-b border-slate-200 z-10">
          <div className="flex items-center gap-3">
            <div className="bg-slate-900 text-white w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold">
              {getInitials(teacher.fullName)}
            </div>
            <div>
              <h3 className="font-semibold text-slate-800">
                {teacher.fullName}
              </h3>
              <p className="text-xs text-slate-500">{teacher.employeeCode}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="px-6 py-5 space-y-6">
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${statusBadge(
                teacher.status
              )}`}
            >
              <CheckCircle2 size={12} />
              {statusLabel(teacher.status)}
            </span>
            {teacher.isClassTeacher && teacher.assignedStandard && teacher.assignedDivision && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-violet-50 text-violet-700 border border-violet-200">
                Class Teacher: Std {teacher.assignedStandard}-{teacher.assignedDivision}
              </span>
            )}
          </div>

          <section>
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Personal Information
            </h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-slate-400 text-xs">Designation</p>
                <p className="font-medium text-slate-700">{teacher.designation}</p>
              </div>
              <div>
                <p className="text-slate-400 text-xs">Qualification</p>
                <p className="font-medium text-slate-700">
                  {teacher.educationalQualification}
                </p>
              </div>
              <div>
                <p className="text-slate-400 text-xs">Blood Group</p>
                <p className="font-medium text-slate-700">
                  {teacher.bloodGroup ?? "—"}
                </p>
              </div>
              <div>
                <p className="text-slate-400 text-xs">Years of Service</p>
                <p className="font-medium text-slate-700">{yearsOfService} years</p>
              </div>
            </div>
          </section>

          <section>
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Contact
            </h4>
            <div className="space-y-2">
              <a
                href={`tel:${teacher.phone}`}
                className="flex items-center gap-3 text-sm text-slate-600 hover:text-slate-900 transition-colors"
              >
                <Phone size={16} className="text-slate-400" />
                <span className="font-mono">{teacher.phone}</span>
              </a>
              <a
                href={`mailto:${teacher.email}`}
                className="flex items-center gap-3 text-sm text-slate-600 hover:text-slate-900 transition-colors"
              >
                <Mail size={16} className="text-slate-400" />
                <span>{teacher.email}</span>
              </a>
              <a
                href={`https://wa.me/91${teacher.phone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-sm text-emerald-600 hover:text-emerald-700 transition-colors"
              >
                <Mail size={16} />
                <span>Open WhatsApp Chat</span>
              </a>
            </div>
          </section>

          <section>
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Teaching Assignment
            </h4>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-slate-400 text-xs">Assigned Class</p>
                <p className="font-medium text-slate-700">
                  {teacher.assignedStandard
                    ? `Std ${teacher.assignedStandard} - Div ${teacher.assignedDivision}`
                    : "—"}
                </p>
              </div>
              <div>
                <p className="text-slate-400 text-xs">Joining Date</p>
                <p className="font-medium text-slate-700">
                  {new Date(teacher.joiningDate).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
            {teacher.subjectsTaught.length > 0 && (
              <div className="mt-3">
                <p className="text-slate-400 text-xs mb-2">Subjects Taught</p>
                <div className="flex flex-wrap gap-1.5">
                  {teacher.subjectsTaught.map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600"
                    >
                      <BookOpen size={10} />
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>

          {teacher.assignedStandard && teacher.assignedDivision && (
            <section>
              <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Class Responsibility ({classStudents.length} Students)
              </h4>
              <div className="bg-slate-50 rounded-lg border border-slate-200 p-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div>
                    <p className="text-2xl font-bold text-slate-800">
                      {classStudents.length}
                    </p>
                    <p className="text-xs text-slate-500">Total</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-blue-600">
                      {classStudents.filter((s) => s.gender === "Male").length}
                    </p>
                    <p className="text-xs text-slate-500">Boys</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-pink-600">
                      {classStudents.filter((s) => s.gender === "Female").length}
                    </p>
                    <p className="text-xs text-slate-500">Girls</p>
                  </div>
                </div>
              </div>
            </section>
          )}

          <section>
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Weekly Timetable Overview
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border border-slate-200 rounded-lg overflow-hidden">
                <thead>
                  <tr className="bg-slate-50">
                    <th className="px-2 py-2 text-left font-medium text-slate-600 border-b border-slate-200">
                      Period
                    </th>
                    {daysOfWeek.map((d) => (
                      <th
                        key={d}
                        className="px-2 py-2 text-center font-medium text-slate-600 border-b border-slate-200"
                      >
                        {d}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {timetableSlots.map((slot, i) => (
                    <tr
                      key={slot.period}
                      className={
                        i % 2 === 0 ? "bg-white" : "bg-slate-50/50"
                      }
                    >
                      <td className="px-2 py-2 border-b border-slate-100">
                        <div className="font-medium text-slate-700">
                          {slot.period}
                        </div>
                        <div className="text-slate-400">{slot.time}</div>
                      </td>
                      {daysOfWeek.map((d) => {
                        const isFree =
                          (i === 5 && (d === "Sat" || d === "Wed")) ||
                          (i === 7 && d !== "Mon" && d !== "Thu");
                        const subIdx =
                          teacher.subjectsTaught.length > 0
                            ? (i + d.charCodeAt(0)) %
                              teacher.subjectsTaught.length
                            : -1;
                        const sub =
                          teacher.subjectsTaught.length > 0 && !isFree
                            ? teacher.subjectsTaught[subIdx]
                            : null;
                        return (
                          <td
                            key={d}
                            className="px-2 py-2 text-center border-b border-slate-100"
                          >
                            {sub ? (
                              <span className="inline-block px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 text-[10px] font-medium">
                                {sub.slice(0, 6)}
                              </span>
                            ) : (
                              <span className="text-slate-300">—</span>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section>
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
              Leave & Attendance History
            </h4>
            <div className="space-y-2">
              {[
                { label: "Total Working Days (2026-27)", value: "142" },
                { label: "Days Present", value: "136" },
                { label: "Leaves Taken", value: "4" },
                { label: "Leaves Balance", value: "8" },
                { label: "Medical Leaves", value: "1" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between text-sm py-1.5 border-b border-slate-100 last:border-0"
                >
                  <span className="text-slate-500">{item.label}</span>
                  <span className="font-semibold text-slate-700">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className="sticky bottom-0 bg-white border-t border-slate-200 px-6 py-3 flex gap-2">
          <a
            href={`tel:${teacher.phone}`}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors"
          >
            <Phone size={15} />
            Call
          </a>
          <a
            href={`https://wa.me/91${teacher.phone}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-emerald-600 transition-colors"
          >
            <Mail size={15} />
            WhatsApp
          </a>
        </div>
      </div>
    </>
  );
}
