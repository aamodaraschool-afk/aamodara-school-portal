"use client";

import { useState, useMemo } from "react";
import {
  Search,
  Filter,
  Plus,
  Download,
  Phone,
  Mail,
  GraduationCap,
  BookOpen,
  Briefcase,
  Users,
  Eye,
  Edit,
  Clock,
  CheckCircle2,
  LayoutGrid,
  List,
  MessageCircle,
} from "lucide-react";
import { mockTeachers, mockStudents } from "@/lib/mockData";
import type { Teacher } from "@/lib/schemas/teacher";
import TeacherFormModal from "@/components/teachers/TeacherFormModal";
import TeacherDetailDrawer from "@/components/teachers/TeacherDetailDrawer";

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

const allDesignations = [
  "Headmaster",
  "Primary Teacher (Std 1-5)",
  "Upper Primary Teacher (Std 6-8)",
  "Special Educator",
  "Administrative Clerk",
  "Peon/Support Staff",
] as const;

export default function TeachersPage() {
  const [teachers, setTeachers] = useState<Teacher[]>(mockTeachers);
  const [search, setSearch] = useState("");
  const [filterDesig, setFilterDesig] = useState("all");
  const [filterStd, setFilterStd] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const [showFormModal, setShowFormModal] = useState(false);
  const [editTeacher, setEditTeacher] = useState<Teacher | null>(null);
  const [detailDrawer, setDetailDrawer] = useState<Teacher | null>(null);

  const filtered = useMemo(() => {
    return teachers.filter((t) => {
      const q = search.toLowerCase();
      const matchSearch =
        !q ||
        t.fullName.toLowerCase().includes(q) ||
        t.employeeCode.toLowerCase().includes(q) ||
        t.subjectsTaught.some((s) => s.toLowerCase().includes(q));
      const matchDesig = filterDesig === "all" || t.designation === filterDesig;
      const matchStd =
        filterStd === "all" ||
        t.assignedStandard === Number(filterStd);
      const matchStatus =
        filterStatus === "all" || t.status === filterStatus;
      return matchSearch && matchDesig && matchStd && matchStatus;
    });
  }, [teachers, search, filterDesig, filterStd, filterStatus]);

  const totalTeaching = teachers.filter(
    (t) =>
      t.designation === "Headmaster" ||
      t.designation === "Primary Teacher (Std 1-5)" ||
      t.designation === "Upper Primary Teacher (Std 6-8)"
  ).length;
  const primaryTeachers = teachers.filter(
    (t) => t.designation === "Primary Teacher (Std 1-5)"
  ).length;
  const upperPrimary = teachers.filter(
    (t) => t.designation === "Upper Primary Teacher (Std 6-8)"
  ).length;
  const onLeave = teachers.filter((t) => t.status === "ON_LEAVE").length;

  function handleSave(data: Omit<Teacher, "id">) {
    if (editTeacher) {
      setTeachers((prev) =>
        prev.map((t) =>
          t.id === editTeacher.id ? { ...t, ...data } : t
        )
      );
    } else {
      const newTeacher: Teacher = {
        ...data,
        id: `tch-${String(teachers.length + 1).padStart(3, "0")}`,
      };
      setTeachers((prev) => [...prev, newTeacher]);
    }
    setEditTeacher(null);
  }

  function exportCSV() {
    const header = [
      "Employee Code",
      "Name",
      "Designation",
      "Std",
      "Div",
      "Class Teacher",
      "Subjects",
      "Qualification",
      "Phone",
      "Email",
      "Joining Date",
      "Blood Group",
      "Status",
    ];
    const rows = filtered.map((t) => [
      t.employeeCode,
      t.fullName,
      t.designation,
      t.assignedStandard ?? "",
      t.assignedDivision ?? "",
      t.isClassTeacher ? "Yes" : "No",
      t.subjectsTaught.join("; "),
      t.educationalQualification,
      t.phone,
      t.email,
      t.joiningDate,
      t.bloodGroup ?? "",
      t.status,
    ]);
    const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "staff-roster.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-slate-800">
          Faculty & Staff Directory
        </h2>
        <div className="flex gap-2">
          <button
            onClick={exportCSV}
            className="inline-flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
          >
            <Download size={16} />
            Export Roster
          </button>
          <button
            onClick={() => {
              setEditTeacher(null);
              setShowFormModal(true);
            }}
            className="inline-flex items-center gap-2 bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-800 transition-colors"
          >
            <Plus size={16} />
            Add New Teacher
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3 shadow-sm">
          <div className="bg-blue-500 text-white p-2.5 rounded-lg">
            <GraduationCap size={18} />
          </div>
          <div>
            <p className="text-xs text-slate-500">Teaching Staff</p>
            <p className="text-xl font-bold text-slate-800">{totalTeaching}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3 shadow-sm">
          <div className="bg-emerald-500 text-white p-2.5 rounded-lg">
            <Users size={18} />
          </div>
          <div>
            <p className="text-xs text-slate-500">Primary (Std 1-5)</p>
            <p className="text-xl font-bold text-slate-800">{primaryTeachers}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3 shadow-sm">
          <div className="bg-violet-500 text-white p-2.5 rounded-lg">
            <BookOpen size={18} />
          </div>
          <div>
            <p className="text-xs text-slate-500">Upper Primary (6-8)</p>
            <p className="text-xl font-bold text-slate-800">{upperPrimary}</p>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 flex items-center gap-3 shadow-sm">
          <div className="bg-amber-500 text-white p-2.5 rounded-lg">
            <Clock size={18} />
          </div>
          <div>
            <p className="text-xs text-slate-500">On Leave Today</p>
            <p className="text-xl font-bold text-slate-800">{onLeave}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search by name, code, or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
          />
        </div>

        <select
          value={filterDesig}
          onChange={(e) => setFilterDesig(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
        >
          <option value="all">All Designations</option>
          {allDesignations.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        <select
          value={filterStd}
          onChange={(e) => setFilterStd(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
        >
          <option value="all">All Classes</option>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <option key={n} value={n}>
              Std {n}
            </option>
          ))}
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
        >
          <option value="all">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="ON_LEAVE">On Leave</option>
          <option value="DEPUTATION">Deputation</option>
          <option value="RETIRED">Retired</option>
        </select>

        <div className="flex border border-slate-200 rounded-lg overflow-hidden">
          <button
            onClick={() => setViewMode("grid")}
            className={`p-2 transition-colors ${
              viewMode === "grid"
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-500 hover:bg-slate-50"
            }`}
          >
            <LayoutGrid size={16} />
          </button>
          <button
            onClick={() => setViewMode("table")}
            className={`p-2 transition-colors ${
              viewMode === "table"
                ? "bg-slate-900 text-white"
                : "bg-white text-slate-500 hover:bg-slate-50"
            }`}
          >
            <List size={16} />
          </button>
        </div>
      </div>

      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((t) => (
            <div
              key={t.id}
              className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-3">
                <div className="bg-slate-900 text-white w-11 h-11 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                  {getInitials(t.fullName)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-800 text-sm truncate">
                    {t.fullName}
                  </h3>
                  <p className="text-xs text-slate-500">{t.employeeCode}</p>
                </div>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${statusBadge(
                    t.status
                  )}`}
                >
                  <CheckCircle2 size={10} />
                  {statusLabel(t.status)}
                </span>
              </div>

              <div className="mt-3">
                <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                  {t.designation}
                </span>
              </div>

              {t.assignedStandard && t.isClassTeacher && (
                <div className="mt-2">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-violet-50 text-violet-700 border border-violet-200">
                    <Briefcase size={10} />
                    Class Teacher: Std {t.assignedStandard}-{t.assignedDivision}
                  </span>
                </div>
              )}

              {t.subjectsTaught.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1">
                  {t.subjectsTaught.map((s) => (
                    <span
                      key={s}
                      className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-blue-50 text-blue-600"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-3 text-xs text-slate-500">
                {t.educationalQualification}
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2">
                <a
                  href={`tel:${t.phone}`}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-emerald-100 transition-colors"
                >
                  <Phone size={12} />
                  Call
                </a>
                <a
                  href={`https://wa.me/91${t.phone}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-green-50 text-green-700 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-green-100 transition-colors"
                >
                  <MessageCircle size={12} />
                  WhatsApp
                </a>
              </div>

              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => setDetailDrawer(t)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-slate-50 transition-colors"
                >
                  <Eye size={12} />
                  Details
                </button>
                <button
                  onClick={() => {
                    setEditTeacher(t);
                    setShowFormModal(true);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-slate-50 transition-colors"
                >
                  <Edit size={12} />
                  Edit
                </button>
                <button className="inline-flex items-center justify-center gap-1.5 bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-slate-50 transition-colors">
                  <Clock size={12} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 text-left text-slate-600">
                  <th className="px-4 py-3 font-medium">Code</th>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Designation</th>
                  <th className="px-4 py-3 font-medium">Class</th>
                  <th className="px-4 py-3 font-medium">Subjects</th>
                  <th className="px-4 py-3 font-medium">Phone</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr
                    key={t.id}
                    className="border-t border-slate-100 hover:bg-slate-50 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700">
                      {t.employeeCode}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="bg-slate-200 text-slate-600 w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0">
                          {getInitials(t.fullName)}
                        </div>
                        <span className="font-medium text-slate-800">
                          {t.fullName}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">{t.designation}</td>
                    <td className="px-4 py-3 text-xs">
                      {t.assignedStandard
                        ? `Std ${t.assignedStandard}-${t.assignedDivision}`
                        : "—"}
                      {t.isClassTeacher && (
                        <span className="ml-1 text-violet-600 font-medium">
                          (CT)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {t.subjectsTaught.slice(0, 2).map((s) => (
                          <span
                            key={s}
                            className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-50 text-blue-600"
                          >
                            {s}
                          </span>
                        ))}
                        {t.subjectsTaught.length > 2 && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-500">
                            +{t.subjectsTaught.length - 2}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{t.phone}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${statusBadge(
                          t.status
                        )}`}
                      >
                        {statusLabel(t.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button
                          onClick={() => setDetailDrawer(t)}
                          className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
                          title="View Details"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => {
                            setEditTeacher(t);
                            setShowFormModal(true);
                          }}
                          className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
                          title="Edit Profile"
                        >
                          <Edit size={14} />
                        </button>
                        <a
                          href={`tel:${t.phone}`}
                          className="p-1.5 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-700 transition-colors"
                          title="Call"
                        >
                          <Phone size={14} />
                        </a>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 border-t border-slate-200 text-xs text-slate-500">
            Showing {filtered.length} of {teachers.length} staff members
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <GraduationCap size={40} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-500 text-sm">
            No teachers found matching your filters.
          </p>
        </div>
      )}

      <TeacherFormModal
        open={showFormModal}
        onClose={() => {
          setShowFormModal(false);
          setEditTeacher(null);
        }}
        onSave={handleSave}
        editTeacher={editTeacher}
      />

      <TeacherDetailDrawer
        open={detailDrawer !== null}
        teacher={detailDrawer}
        onClose={() => setDetailDrawer(null)}
      />
    </div>
  );
}
