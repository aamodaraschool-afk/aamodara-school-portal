"use client";

import { useState } from "react";
import { X, AlertCircle } from "lucide-react";
import type { Teacher, Designation, TeacherStatus, BloodGroup } from "@/types";

const allSubjects = [
  "Gujarati",
  "Mathematics",
  "Science",
  "Social Science",
  "Hindi",
  "English",
];

const designations: Designation[] = [
  "Headmaster",
  "Primary Teacher (Std 1-5)",
  "Upper Primary Teacher (Std 6-8)",
  "Special Educator",
  "Administrative Clerk",
  "Peon/Support Staff",
];

const statuses: TeacherStatus[] = ["ACTIVE", "ON_LEAVE", "DEPUTATION", "RETIRED"];

const bloodGroups: BloodGroup[] = ["A+", "B+", "O+", "AB+", "A-", "B-", "O-", "AB-"];

interface FormErrors {
  employeeCode?: string;
  fullName?: string;
  designation?: string;
  educationalQualification?: string;
  phone?: string;
  email?: string;
  joiningDate?: string;
  assignedStandard?: string;
  subjectsTaught?: string;
}

interface TeacherFormModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (teacher: Omit<Teacher, "id">) => void;
  editTeacher?: Teacher | null;
}

function getInitialForm(editTeacher?: Teacher | null) {
  if (editTeacher) {
    return {
      employeeCode: editTeacher.employeeCode,
      fullName: editTeacher.fullName,
      designation: editTeacher.designation,
      qual: editTeacher.educationalQualification,
      std: (editTeacher.assignedStandard ?? "") as number | "",
      div: (editTeacher.assignedDivision ?? "A") as "A" | "B",
      isClassTeacher: editTeacher.isClassTeacher,
      subjects: [...editTeacher.subjectsTaught],
      phone: editTeacher.phone,
      email: editTeacher.email,
      joiningDate: editTeacher.joiningDate,
      bloodGroup: (editTeacher.bloodGroup ?? "") as BloodGroup | "",
      status: editTeacher.status,
    };
  }
  return {
    employeeCode: "",
    fullName: "",
    designation: "Upper Primary Teacher (Std 6-8)" as Designation,
    qual: "",
    std: "" as number | "",
    div: "A" as "A" | "B",
    isClassTeacher: false,
    subjects: [] as string[],
    phone: "",
    email: "",
    joiningDate: "",
    bloodGroup: "" as BloodGroup | "",
    status: "ACTIVE" as TeacherStatus,
  };
}

export default function TeacherFormModal({
  open,
  onClose,
  onSave,
  editTeacher,
}: TeacherFormModalProps) {
  const [formKey, setFormKey] = useState("new");
  const [employeeCode, setEmployeeCode] = useState("");
  const [fullName, setFullName] = useState("");
  const [designation, setDesignation] = useState<Designation>(
    "Upper Primary Teacher (Std 6-8)"
  );
  const [qual, setQual] = useState("");
  const [std, setStd] = useState<number | "">("");
  const [div, setDiv] = useState<"A" | "B">("A");
  const [isClassTeacher, setIsClassTeacher] = useState(false);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [joiningDate, setJoiningDate] = useState("");
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | "">("");
  const [status, setStatus] = useState<TeacherStatus>("ACTIVE");
  const [errors, setErrors] = useState<FormErrors>({});

  const nextKey = `${open ? "open" : "closed"}-${editTeacher?.id ?? "new"}`;
  if (formKey !== nextKey) {
    const f = getInitialForm(editTeacher);
    setFormKey(nextKey);
    setEmployeeCode(f.employeeCode);
    setFullName(f.fullName);
    setDesignation(f.designation);
    setQual(f.qual);
    setStd(f.std);
    setDiv(f.div);
    setIsClassTeacher(f.isClassTeacher);
    setSubjects(f.subjects);
    setPhone(f.phone);
    setEmail(f.email);
    setJoiningDate(f.joiningDate);
    setBloodGroup(f.bloodGroup);
    setStatus(f.status);
    setErrors({});
  }

  function resetForm() {
    const f = getInitialForm(null);
    setEmployeeCode(f.employeeCode);
    setFullName(f.fullName);
    setDesignation(f.designation);
    setQual(f.qual);
    setStd(f.std);
    setDiv(f.div);
    setIsClassTeacher(f.isClassTeacher);
    setSubjects(f.subjects);
    setPhone(f.phone);
    setEmail(f.email);
    setJoiningDate(f.joiningDate);
    setBloodGroup(f.bloodGroup);
    setStatus(f.status);
    setErrors({});
  }

  function toggleSubject(subject: string) {
    setSubjects((prev) =>
      prev.includes(subject)
        ? prev.filter((s) => s !== subject)
        : [...prev, subject]
    );
  }

  function validate(): boolean {
    const e: FormErrors = {};

    if (!employeeCode.trim()) e.employeeCode = "Employee code is required";
    if (!fullName.trim() || fullName.trim().length < 2)
      e.fullName = "Name must be at least 2 characters";
    if (!qual.trim()) e.educationalQualification = "Qualification is required";
    if (!/^[6-9]\d{9}$/.test(phone))
      e.phone = "Must be a valid 10-digit Indian mobile number";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      e.email = "Must be a valid email address";
    if (!joiningDate) e.joiningDate = "Joining date is required";
    if (subjects.length === 0)
      e.subjectsTaught = "Select at least one subject";

    const needsClass =
      designation === "Headmaster" ||
      designation === "Primary Teacher (Std 1-5)" ||
      designation === "Upper Primary Teacher (Std 6-8)" ||
      designation === "Special Educator";
    if (needsClass && !std) {
      e.assignedStandard = "Class assignment is required";
    }

    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (!validate()) return;

    const needsClass =
      designation === "Headmaster" ||
      designation === "Primary Teacher (Std 1-5)" ||
      designation === "Upper Primary Teacher (Std 6-8)" ||
      designation === "Special Educator";

    onSave({
      employeeCode: employeeCode.trim(),
      fullName: fullName.trim(),
      designation,
      assignedStandard: needsClass && std ? Number(std) : null,
      assignedDivision: needsClass && std ? div : null,
      isClassTeacher: needsClass ? isClassTeacher : false,
      subjectsTaught: subjects,
      educationalQualification: qual.trim(),
      phone: phone.trim(),
      email: email.trim(),
      joiningDate,
      bloodGroup: bloodGroup || undefined,
      status,
    });

    resetForm();
    onClose();
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white flex items-center justify-between px-6 py-4 border-b border-slate-200 z-10">
          <h3 className="font-semibold text-slate-800 text-lg">
            {editTeacher ? "Edit Faculty Profile" : "Add New Teacher"}
          </h3>
          <button
            onClick={() => {
              resetForm();
              onClose();
            }}
            className="p-1 rounded hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Employee Code *
              </label>
              <input
                type="text"
                value={employeeCode}
                onChange={(e) => setEmployeeCode(e.target.value)}
                placeholder="TCH-001"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
              {errors.employeeCode && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.employeeCode}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Full Name *
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Teacher full name"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.fullName}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Designation *
              </label>
              <select
                value={designation}
                onChange={(e) => setDesignation(e.target.value as Designation)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
              >
                {designations.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Educational Qualification *
              </label>
              <input
                type="text"
                value={qual}
                onChange={(e) => setQual(e.target.value)}
                placeholder="e.g. M.Sc., B.Ed."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
              {errors.educationalQualification && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.educationalQualification}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Assigned Standard
              </label>
              <select
                value={std}
                onChange={(e) =>
                  setStd(e.target.value ? Number(e.target.value) : "")
                }
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
              >
                <option value="">— None —</option>
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={n}>
                    Standard {n}
                  </option>
                ))}
              </select>
              {errors.assignedStandard && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.assignedStandard}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Division
              </label>
              <div className="flex gap-3 items-center">
                <select
                  value={div}
                  onChange={(e) => setDiv(e.target.value as "A" | "B")}
                  className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
                >
                  <option value="A">Div A</option>
                  <option value="B">Div B</option>
                </select>
                <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={isClassTeacher}
                    onChange={(e) => setIsClassTeacher(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  Is Class Teacher
                </label>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Subjects Taught *
              </label>
              <div className="flex flex-wrap gap-2">
                {allSubjects.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSubject(s)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                      subjects.includes(s)
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-600 border-slate-200 hover:border-slate-400"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              {errors.subjectsTaught && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.subjectsTaught}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Phone Number *
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile"
                maxLength={10}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.phone}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Email *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@aamodara.edu.in"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.email}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Joining Date *
              </label>
              <input
                type="date"
                value={joiningDate}
                onChange={(e) => setJoiningDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
              />
              {errors.joiningDate && (
                <p className="mt-1 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle size={12} /> {errors.joiningDate}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Blood Group
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value as BloodGroup | "")}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
              >
                <option value="">— Select —</option>
                {bloodGroups.map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Status *
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TeacherStatus)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300"
              >
                {statuses.map((s) => (
                  <option key={s} value={s}>
                    {s === "ON_LEAVE"
                      ? "On Leave"
                      : s === "DEPUTATION"
                      ? "Deputation"
                      : s === "RETIRED"
                      ? "Retired"
                      : "Active"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => {
                resetForm();
                onClose();
              }}
              className="px-5 py-2 text-sm text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-sm bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors"
            >
              {editTeacher ? "Save Changes" : "Add Teacher"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
