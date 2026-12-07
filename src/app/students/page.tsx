"use client";

import { useState, useMemo } from "react";
import {
  Search,
  Filter,
  Plus,
  Download,
  Eye,
  Edit,
  FileText,
  X,
} from "lucide-react";
import { mockStudents } from "@/lib/mockData";
import type { Student } from "@/lib/schemas/student";

export default function StudentsPage() {
  const [search, setSearch] = useState("");
  const [filterStd, setFilterStd] = useState<string>("all");
  const [filterDiv, setFilterDiv] = useState<string>("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewProfile, setViewProfile] = useState<Student | null>(null);

  const filtered = useMemo(() => {
    return mockStudents.filter((s) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        s.grNumber.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.mobileNumber.includes(q);
      const matchStd = filterStd === "all" || s.standard === Number(filterStd);
      const matchDiv = filterDiv === "all" || s.division === filterDiv;
      return matchSearch && matchStd && matchDiv;
    });
  }, [search, filterStd, filterDiv]);

  function exportCSV() {
    const header = [
      "GR No",
      "Roll No",
      "Name",
      "Std",
      "Div",
      "Gender",
      "DOB",
      "Aadhaar",
      "Guardian",
      "Mobile",
      "Address",
      "Category",
      "Admission Date",
    ];
    const rows = filtered.map((s) => [
      s.grNumber,
      s.rollNo,
      s.name,
      s.standard,
      s.division,
      s.gender,
      s.dateOfBirth,
      s.aadhaarNo,
      s.guardianName,
      s.mobileNumber,
      s.address,
      s.category,
      s.admissionDate,
    ]);
    const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "students-gr.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-800">
          General Register (GR) & Students
        </h2>
        <div className="flex gap-2">
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            <Download size={16} />
            Export CSV
          </button>
          <button
            onClick={() => setShowAddModal(true)}
            className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors"
          >
            <Plus size={16} />
            Add Student (GR Entry)
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search by GR No, Name, or Mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
          />
        </div>
        <select
          value={filterStd}
          onChange={(e) => setFilterStd(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
        >
          <option value="all">All Standards</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <option key={n} value={n}>
              Standard {n}
            </option>
          ))}
        </select>
        <select
          value={filterDiv}
          onChange={(e) => setFilterDiv(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
        >
          <option value="all">All Divisions</option>
          <option value="A">Div A</option>
          <option value="B">Div B</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-left text-slate-600">
                <th className="px-4 py-3 font-medium">GR No</th>
                <th className="px-4 py-3 font-medium">Roll</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Std</th>
                <th className="px-4 py-3 font-medium">Div</th>
                <th className="px-4 py-3 font-medium">Gender</th>
                <th className="px-4 py-3 font-medium">Guardian</th>
                <th className="px-4 py-3 font-medium">Mobile</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s) => (
                <tr
                  key={s.id}
                  className="border-t border-slate-100 hover:bg-slate-50 transition-colors"
                >
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                    {s.grNumber}
                  </td>
                  <td className="px-4 py-3">{s.rollNo}</td>
                  <td className="px-4 py-3 font-medium text-slate-800">
                    {s.name}
                  </td>
                  <td className="px-4 py-3">{s.standard}</td>
                  <td className="px-4 py-3">{s.division}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                        s.gender === "M"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-pink-100 text-pink-700"
                      }`}
                    >
                      {s.gender === "M" ? "Male" : "Female"}
                    </span>
                  </td>
                  <td className="px-4 py-3">{s.guardianName}</td>
                  <td className="px-4 py-3 font-mono text-xs">{s.mobileNumber}</td>
                  <td className="px-4 py-3">
                    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                      {s.category}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button
                        onClick={() => setViewProfile(s)}
                        className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
                        title="View Profile"
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
                        title="Edit"
                      >
                        <Edit size={15} />
                      </button>
                      <button
                        className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
                        title="Bonafide Certificate"
                      >
                        <FileText size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-slate-200 text-xs text-slate-500">
          Showing {filtered.length} of {mockStudents.length} students
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="font-semibold text-slate-800">
                Add New Student (GR Entry)
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1 rounded hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <form className="px-6 py-4 space-y-4" onSubmit={(e) => { e.preventDefault(); setShowAddModal(false); }}>
              <div className="grid grid-cols-2 gap-4">
                {[
                  { label: "GR Number", name: "grNumber", placeholder: "GR-1056" },
                  { label: "Roll No", name: "rollNo", placeholder: "1", type: "number" },
                  { label: "Student Name", name: "name", placeholder: "Full Name", span: true },
                  { label: "Guardian Name", name: "guardianName", placeholder: "Father/Guardian", span: true },
                  { label: "Mobile Number", name: "mobile", placeholder: "10-digit mobile" },
                  { label: "Aadhaar Number", name: "aadhaar", placeholder: "12-digit UID" },
                  { label: "Date of Birth", name: "dob", type: "date" },
                  { label: "Admission Date", name: "admDate", type: "date" },
                ].map((field) => (
                  <div
                    key={field.name}
                    className={field.span ? "col-span-2" : ""}
                  >
                    <label className="block text-xs font-medium text-slate-600 mb-1">
                      {field.label}
                    </label>
                    <input
                      type={field.type ?? "text"}
                      placeholder={field.placeholder}
                      className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
                    />
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Standard
                  </label>
                  <select className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Division
                  </label>
                  <select className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300">
                    <option>A</option>
                    <option>B</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Gender
                  </label>
                  <select className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300">
                    <option value="M">Male</option>
                    <option value="F">Female</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Category
                  </label>
                  <select className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300">
                    {["General", "SC", "ST", "OBC", "EWS"].map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">
                    Address
                  </label>
                  <textarea
                    rows={2}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
                    placeholder="Full address"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm bg-slate-900 text-white rounded-lg hover:bg-slate-800"
                >
                  Save Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {viewProfile && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h3 className="font-semibold text-slate-800">Student Profile</h3>
              <button
                onClick={() => setViewProfile(null)}
                className="p-1 rounded hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
            <div className="px-6 py-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">GR Number</span>
                <span className="font-mono font-semibold">{viewProfile.grNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Name</span>
                <span className="font-medium">{viewProfile.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Class</span>
                <span>
                  Std {viewProfile.standard} — Div {viewProfile.division}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Roll No</span>
                <span>{viewProfile.rollNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Gender</span>
                <span>{viewProfile.gender === "M" ? "Male" : "Female"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date of Birth</span>
                <span>{viewProfile.dateOfBirth}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Aadhaar</span>
                <span className="font-mono">{viewProfile.aadhaarNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Guardian</span>
                <span>{viewProfile.guardianName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Mobile</span>
                <span className="font-mono">{viewProfile.mobileNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Category</span>
                <span>{viewProfile.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Admission Date</span>
                <span>{viewProfile.admissionDate}</span>
              </div>
              <div>
                <span className="text-slate-500">Address</span>
                <p className="mt-1 text-slate-700">{viewProfile.address}</p>
              </div>
            </div>
            <div className="px-6 py-3 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setViewProfile(null)}
                className="px-4 py-2 text-sm bg-slate-900 text-white rounded-lg hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
