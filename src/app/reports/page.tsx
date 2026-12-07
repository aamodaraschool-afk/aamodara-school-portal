"use client";

import { Printer, FileText, Download } from "lucide-react";

export default function ReportsPage() {
  const reports = [
    {
      title: "Bonafide Certificate",
      description:
        "Generate a bonafide certificate for any enrolled student with school stamp and principal signature placeholder.",
    },
    {
      title: "Leaving Certificate",
      description:
        "Issue a Transfer / Leaving Certificate with complete academic history and conduct remarks.",
    },
    {
      title: "Monthly Attendance Report",
      description:
        "Class-wise consolidated monthly attendance report with student-level breakdown and percentages.",
    },
    {
      title: "Exam Marksheet — Class-wise",
      description:
        "Printable marksheet for PAT, Quarterly, or Semester exams with grades and remarks.",
    },
    {
      title: "Student ID Card",
      description:
        "Printable student identity card with photo placeholder, GR Number, and class details.",
    },
    {
      title: "Fee Receipt",
      description:
        "Generate a formatted fee receipt with student details and amount paid.",
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">
        Printable Reports & Certificates
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reports.map((r) => (
          <div
            key={r.title}
            className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="bg-slate-100 text-slate-600 p-2 rounded-lg">
                <FileText size={20} />
              </div>
              <h3 className="font-semibold text-slate-800 text-sm">{r.title}</h3>
            </div>
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              {r.description}
            </p>
            <div className="flex gap-2">
              <button className="flex-1 inline-flex items-center justify-center gap-2 bg-slate-900 text-white px-3 py-2 rounded-lg text-xs font-medium hover:bg-slate-800 transition-colors">
                <Printer size={14} />
                Print
              </button>
              <button className="inline-flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-700 px-3 py-2 rounded-lg text-xs font-medium hover:bg-slate-50 transition-colors">
                <Download size={14} />
                PDF
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
