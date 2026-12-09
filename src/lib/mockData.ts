import realStudentsDataset from "@/data/students/students-2026-27.json";
import type { Teacher } from "@/lib/schemas/teacher";
import type { DailyAttendance, DailyAttendanceSummary, AttendanceStatus } from "@/lib/schemas/attendance";
import type { ExamResult } from "@/lib/schemas/exam";

export type Gender = "Male" | "Female";
export type StudentCategory = "OBC" | "SC" | "ST" | "General";
export type StudentStatus = "Active";

export interface Student {
  id: string;
  studentPen: string;
  grNumber: string;
  rollNumber: number;
  fullName: string;
  standard: number; // 0 = Balvatika (UKG/KG2/PP1), 1-8 = I..VIII
  classLabel: string;
  division: "A";
  gender: Gender;
  fatherName: string;
  motherName: string;
  guardianName: string;
  guardianPhone: string;
  category: StudentCategory;
  bpl: boolean;
  cwsn: boolean;
  isRepeater: boolean;
  status: StudentStatus;
  academicYear: string;
}

interface RawStudent {
  id: string;
  grNumber: string;
  studentPen: string;
  rollNumber: number;
  fullName: string;
  standard: number;
  classLabel: string;
  division: string;
  gender: string;
  fatherName: string;
  motherName: string;
  guardianName: string;
  guardianPhone: string;
  category: string;
  rawCategory: string;
  bpl: boolean;
  cwsn: boolean;
  isRepeater: boolean;
  entryStatus: string;
  status: string;
  academicYear: string;
}

interface RealStudentsDataset {
  schoolName: string;
  gujaratiSchoolName: string;
  udiseCode: string;
  taluka: string;
  district: string;
  academicYear: string;
  totalStudents: number;
  students: RawStudent[];
}

const dataset = realStudentsDataset as RealStudentsDataset;

function toGender(g: string): Gender {
  return g === "Female" ? "Female" : "Male";
}

function toCategory(c: string): StudentCategory {
  if (c === "SC" || c === "ST" || c === "OBC" || c === "General") return c;
  return "General";
}

function mapStudent(s: RawStudent): Student {
  return {
    id: s.id,
    studentPen: s.studentPen,
    grNumber: s.grNumber || s.studentPen,
    rollNumber: s.rollNumber,
    fullName: s.fullName,
    standard: s.standard,
    classLabel: s.classLabel,
    division: "A",
    gender: toGender(s.gender),
    fatherName: s.fatherName,
    motherName: s.motherName,
    guardianName: s.guardianName,
    guardianPhone: s.guardianPhone ?? "",
    category: toCategory(s.category),
    bpl: Boolean(s.bpl),
    cwsn: Boolean(s.cwsn),
    isRepeater: Boolean(s.isRepeater),
    status: "Active",
    academicYear: s.academicYear,
  };
}

export const INITIAL_STUDENTS: Student[] = dataset.students.map(mapStudent);
export const MOCK_STUDENTS: Student[] = INITIAL_STUDENTS;
export const mockStudents: Student[] = INITIAL_STUDENTS;
export const schoolMeta = {
  schoolName: dataset.schoolName,
  gujaratiSchoolName: dataset.gujaratiSchoolName,
  udiseCode: dataset.udiseCode,
  taluka: dataset.taluka,
  district: dataset.district,
  academicYear: dataset.academicYear,
};

export const CLASS_OPTIONS: { value: number; label: string }[] = [
  { value: 0, label: "Balvatika (UKG/KG2/PP1)" },
  { value: 1, label: "Std 1 (I)" },
  { value: 2, label: "Std 2 (II)" },
  { value: 3, label: "Std 3 (III)" },
  { value: 4, label: "Std 4 (IV)" },
  { value: 5, label: "Std 5 (V)" },
  { value: 6, label: "Std 6 (VI)" },
  { value: 7, label: "Std 7 (VII)" },
  { value: 8, label: "Std 8 (VIII)" },
];

export function getClassLabel(standard: number): string {
  const found = CLASS_OPTIONS.find((c) => c.value === standard);
  return found ? found.label : `Std ${standard}`;
}

export function getShortClassLabel(standard: number): string {
  const map: Record<number, string> = {
    0: "Balvatika",
    1: "Std 1",
    2: "Std 2",
    3: "Std 3",
    4: "Std 4",
    5: "Std 5",
    6: "Std 6",
    7: "Std 7",
    8: "Std 8",
  };
  return map[standard] ?? `Std ${standard}`;
}
type TeacherDesignation =
  | "Headmaster"
  | "Primary Teacher (Std 1-5)"
  | "Upper Primary Teacher (Std 6-8)"
  | "Special Educator"
  | "Administrative Clerk"
  | "Peon/Support Staff";

interface TeacherSeed {
  employeeCode: string;
  fullName: string;
  designation: TeacherDesignation;
  assignedStandard: number | null;
  assignedDivision: "A" | "B" | null;
  isClassTeacher: boolean;
  subjectsTaught: string[];
  educationalQualification: string;
  phone: string;
  email: string;
  joiningDate: string;
  bloodGroup?: "A+" | "B+" | "O+" | "AB+" | "A-" | "B-" | "O-" | "AB-";
  status: "ACTIVE" | "ON_LEAVE" | "DEPUTATION" | "RETIRED";
}

const teacherData: TeacherSeed[] = [
  { employeeCode: "TCH-001", fullName: "Vasantbhai R. Patel", designation: "Headmaster", assignedStandard: 8, assignedDivision: "A", isClassTeacher: true, subjectsTaught: ["Mathematics", "Science"], educationalQualification: "M.Sc., B.Ed.", phone: "9898012345", email: "vasant.patel@aamodara.edu.in", joiningDate: "2005-06-15", bloodGroup: "B+", status: "ACTIVE" },
  { employeeCode: "TCH-002", fullName: "Sonalben K. Thakor", designation: "Upper Primary Teacher (Std 6-8)", assignedStandard: 7, assignedDivision: "A", isClassTeacher: true, subjectsTaught: ["Gujarati", "Hindi"], educationalQualification: "M.A., B.Ed.", phone: "9898023456", email: "sonal.thakor@aamodara.edu.in", joiningDate: "2010-07-01", bloodGroup: "A+", status: "ACTIVE" },
  { employeeCode: "TCH-003", fullName: "Jignesh M. Dave", designation: "Upper Primary Teacher (Std 6-8)", assignedStandard: 8, assignedDivision: "A", isClassTeacher: true, subjectsTaught: ["Social Science", "English"], educationalQualification: "M.A., B.Ed.", phone: "9898034567", email: "jignesh.dave@aamodara.edu.in", joiningDate: "2012-06-20", bloodGroup: "O+", status: "ACTIVE" },
  { employeeCode: "TCH-004", fullName: "Kiritbhai S. Jadeja", designation: "Upper Primary Teacher (Std 6-8)", assignedStandard: 6, assignedDivision: "A", isClassTeacher: true, subjectsTaught: ["Gujarati", "Mathematics"], educationalQualification: "B.Sc., B.Ed.", phone: "9898045678", email: "kirit.jadeja@aamodara.edu.in", joiningDate: "2015-07-10", bloodGroup: "AB+", status: "ACTIVE" },
  { employeeCode: "TCH-005", fullName: "Neha P. Vyas", designation: "Upper Primary Teacher (Std 6-8)", assignedStandard: 6, assignedDivision: "A", isClassTeacher: true, subjectsTaught: ["Mathematics", "Science"], educationalQualification: "M.Sc., B.Ed.", phone: "9898056789", email: "neha.vyas@aamodara.edu.in", joiningDate: "2018-06-25", bloodGroup: "A-", status: "ACTIVE" },
  { employeeCode: "TCH-006", fullName: "Rameshbhai A. Gamit", designation: "Upper Primary Teacher (Std 6-8)", assignedStandard: 7, assignedDivision: "A", isClassTeacher: true, subjectsTaught: ["Science", "Social Science"], educationalQualification: "B.Sc., P.T.C., B.Ed.", phone: "9898067890", email: "ramesh.gamit@aamodara.edu.in", joiningDate: "2014-07-05", bloodGroup: "B-", status: "ACTIVE" },
  { employeeCode: "TCH-007", fullName: "Dipikaben V. Chauhan", designation: "Primary Teacher (Std 1-5)", assignedStandard: null, assignedDivision: null, isClassTeacher: false, subjectsTaught: ["Gujarati", "Hindi", "English"], educationalQualification: "M.A., P.T.C.", phone: "9898078901", email: "dipika.chauhan@aamodara.edu.in", joiningDate: "2019-06-18", bloodGroup: "O-", status: "ACTIVE" },
  { employeeCode: "TCH-008", fullName: "Maheshkumar D. Barot", designation: "Special Educator", assignedStandard: null, assignedDivision: null, isClassTeacher: false, subjectsTaught: ["Gujarati", "Mathematics"], educationalQualification: "M.Ed. (Special Education)", phone: "9898089012", email: "mahesh.barot@aamodara.edu.in", joiningDate: "2021-07-01", bloodGroup: "AB-", status: "ACTIVE" },
  { employeeCode: "TCH-009", fullName: "Kamlaben M. Thakor", designation: "Administrative Clerk", assignedStandard: null, assignedDivision: null, isClassTeacher: false, subjectsTaught: [], educationalQualification: "B.Com.", phone: "9898090123", email: "kamla.thakor@aamodara.edu.in", joiningDate: "2016-04-10", bloodGroup: "B+", status: "ACTIVE" },
  { employeeCode: "TCH-010", fullName: "Prakashbhai N. Gamit", designation: "Peon/Support Staff", assignedStandard: null, assignedDivision: null, isClassTeacher: false, subjectsTaught: [], educationalQualification: "SSC", phone: "9898101234", email: "prakash.gamit@aamodara.edu.in", joiningDate: "2020-08-15", bloodGroup: "O+", status: "ON_LEAVE" },
];

export const mockTeachers: Teacher[] = teacherData.map((t, i) => ({
  id: `tch-${String(i + 1).padStart(3, "0")}`,
  employeeCode: t.employeeCode,
  fullName: t.fullName,
  designation: t.designation,
  assignedStandard: t.assignedStandard,
  assignedDivision: t.assignedDivision,
  isClassTeacher: t.isClassTeacher,
  subjectsTaught: t.subjectsTaught,
  educationalQualification: t.educationalQualification,
  phone: t.phone,
  email: t.email,
  joiningDate: t.joiningDate,
  bloodGroup: t.bloodGroup,
  status: t.status,
}));

// Simple deterministic pseudo-random so SSR/client hydration stays stable.
function seeded(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

const today = new Date();
function dateStr(daysAgo: number): string {
  const d = new Date(today);
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split("T")[0];
}

function statusFor(seed: number): AttendanceStatus {
  const r = seeded(seed);
  if (r > 0.12) return "Present";
  if (r > 0.06) return "Absent";
  if (r > 0.02) return "Leave";
  return "Half Day";
}

function generateAttendance(): DailyAttendance[] {
  const records: DailyAttendance[] = [];
  for (let day = 0; day < 7; day++) {
    const date = dateStr(day);
    INITIAL_STUDENTS.forEach((s, idx) => {
      records.push({
        id: `att-${day}-${s.id}`,
        studentId: s.id,
        date,
        status: statusFor(day * 1000 + idx + s.rollNumber),
      });
    });
  }
  return records;
}

export const mockAttendance: DailyAttendance[] = generateAttendance();

export function getAttendanceSummary(date: string): DailyAttendanceSummary[] {
  const byStd = new Map<number, Student[]>();
  for (const s of INITIAL_STUDENTS) {
    const list = byStd.get(s.standard) ?? [];
    list.push(s);
    byStd.set(s.standard, list);
  }
  const summaries: DailyAttendanceSummary[] = [];
  const standards = Array.from(byStd.keys()).sort((a, b) => a - b);
  for (const std of standards) {
    const students = byStd.get(std) ?? [];
    const dayRecords = mockAttendance.filter((a) => a.date === date && students.some((s) => s.id === a.studentId));
    const present = dayRecords.filter((a) => a.status === "Present").length;
    const absent = dayRecords.filter((a) => a.status === "Absent").length;
    const leave = dayRecords.filter((a) => a.status === "Leave").length;
    const halfDay = dayRecords.filter((a) => a.status === "Half Day").length;
    const total = students.length;
    summaries.push({
      date,
      standard: std,
      division: "A",
      totalEnrolled: total,
      present,
      absent,
      leave,
      halfDay,
      percentage: total > 0 ? Math.round((present / total) * 100) : 0,
    });
  }
  return summaries;
}

const subjects = ["Gujarati", "Maths", "Science", "Social Science", "Hindi", "English"] as const;
const examTypes = ["PAT", "Quarterly", "Semester"] as const;
const totalMarksMap: Record<(typeof examTypes)[number], number> = { PAT: 25, Quarterly: 50, Semester: 100 };

export function getGrade(pct: number): string {
  if (pct >= 91) return "A1";
  if (pct >= 81) return "A2";
  if (pct >= 71) return "B1";
  if (pct >= 61) return "B2";
  if (pct >= 51) return "C1";
  if (pct >= 41) return "C2";
  if (pct >= 33) return "D";
  return "E";
}

function generateExamResults(): ExamResult[] {
  const results: ExamResult[] = [];
  let idx = 0;
  for (const student of INITIAL_STUDENTS) {
    for (const subject of subjects) {
      for (const examType of examTypes) {
        const total = totalMarksMap[examType];
        // deterministic "obtained" based on student/subject/exam
        const base = seeded(idx + student.rollNumber + student.standard * 17 + subject.length * 13);
        const obtained = Math.min(total, Math.max(0, Math.round(total * (0.45 + base * 0.5))));
        const pct = Math.round((obtained / total) * 100);
        results.push({
          id: `exr-${idx++}`,
          studentId: student.id,
          examType,
          subject,
          totalMarks: total,
          obtainedMarks: obtained,
          percentage: pct,
          grade: getGrade(pct),
        });
      }
    }
  }
  return results;
}

export const mockExamResults: ExamResult[] = generateExamResults();
