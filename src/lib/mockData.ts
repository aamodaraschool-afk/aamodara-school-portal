import { Student } from "@/lib/schemas/student";
import { Teacher } from "@/lib/schemas/teacher";
import { DailyAttendance, DailyAttendanceSummary } from "@/lib/schemas/attendance";
import { ExamResult } from "@/lib/schemas/exam";

const studentNames: Array<{ name: string; guardian: string; gender: "M" | "F" }> = [
  { name: "Aarav Patel", guardian: "Rakesh Patel", gender: "M" },
  { name: "Diya Sharma", guardian: "Vikram Sharma", gender: "F" },
  { name: "Vivaan Joshi", guardian: "Mohan Joshi", gender: "M" },
  { name: "Ananya Singh", guardian: "Rajesh Singh", gender: "F" },
  { name: "Arjun Verma", guardian: "Suresh Verma", gender: "M" },
  { name: "Ishita Patel", guardian: "Nitin Patel", gender: "F" },
  { name: "Reyansh Kumar", guardian: "Ajay Kumar", gender: "M" },
  { name: "Saanvi Desai", guardian: "Paresh Desai", gender: "F" },
  { name: "Aditya Mehta", guardian: "Ketan Mehta", gender: "M" },
  { name: "Kiara Joshi", guardian: "Deepak Joshi", gender: "F" },
  { name: "Vihaan Rana", guardian: "Hitesh Rana", gender: "M" },
  { name: "Myra Gupta", guardian: "Manoj Gupta", gender: "F" },
  { name: "Kabir Shah", guardian: "Bhavesh Shah", gender: "M" },
  { name: "Aanya Thakor", guardian: "Mahesh Thakor", gender: "F" },
  { name: "Dhruv Chauhan", guardian: "Kamlesh Chauhan", gender: "M" },
  { name: "Riya Parmar", guardian: "Jitesh Parmar", gender: "F" },
  { name: "Atharv Zala", guardian: "Ramesh Zala", gender: "M" },
  { name: "Tara Vaghela", guardian: "Naresh Vaghela", gender: "F" },
  { name: "Aarush Gamit", guardian: "Narendradas Gamit", gender: "M" },
  { name: "Nandini Vyas", guardian: "Gautam Vyas", gender: "F" },
  { name: "Ojas Dave", guardian: "Chintan Dave", gender: "M" },
  { name: "Prisha Rathwa", guardian: "Vasant Rathwa", gender: "F" },
  { name: "Vedant Jadeja", guardian: "Dinesh Jadeja", gender: "M" },
  { name: "Sneha Barot", guardian: "Kishorbhai Barot", gender: "F" },
  { name: "Harshil Thakor", guardian: "Vasant Thakor", gender: "M" },
  { name: "Bhavya Gohil", guardian: "Jitendradas Gohil", gender: "F" },
  { name: "Daksh Patel", guardian: "Mahendrabhai Patel", gender: "M" },
  { name: "Khushi Thakor", guardian: "Ishvarbhai Thakor", gender: "F" },
  { name: "Manav Soni", guardian: "Ghanshyam Soni", gender: "M" },
  { name: "Jhanvi Prajapati", guardian: "Rajubhai Prajapati", gender: "F" },
  { name: "Tirth Joshi", guardian: "Bhupendradas Joshi", gender: "M" },
  { name: "Ritika Gamit", guardian: "Vinodbhai Gamit", gender: "F" },
  { name: "Parth Vaghela", guardian: "Jagdishbhai Vaghela", gender: "M" },
  { name: "Mansi Chauhan", guardian: "Kailash Chauhan", gender: "F" },
  { name: "Samar Dave", guardian: "Rajendradas Dave", gender: "M" },
];

const categories: Array<"General" | "SC" | "ST" | "OBC" | "EWS"> = [
  "General", "General", "OBC", "SC", "ST", "General", "OBC", "EWS",
  "General", "General", "OBC", "General", "ST", "General", "OBC", "SC",
  "General", "EWS", "General", "General", "OBC", "General", "General", "ST",
  "General", "OBC", "General", "EWS", "General", "SC", "General", "OBC",
  "General", "General", "OBC",
];

const addresses = [
  "Near Bus Stand, Dhansura",
  "Opp. Post Office, Dhansura",
  "Main Road, Dhansura",
  "Behind Primary Health Center, Dhansura",
  "Near Gram Panchayat, Dhansura",
  "Patel Faliyu, Dhansura",
  "Near Temple, Dhansura",
  "Station Road, Dhansura",
  "Near Bank, Dhansura",
  "Mahanagar Society, Dhansura",
  "Near School Gate, Dhansura",
  "New Colony, Dhansura",
  "Behind Water Tank, Dhansura",
  "Near Park, Dhansura",
  "Sardar Patel Road, Dhansura",
  "Near Anganwadi, Dhansura",
  "Gandhi Nagar, Dhansura",
  "Near Railway Crossing, Dhansura",
  "Mill Compound, Dhansura",
  "Near Municipal Office, Dhansura",
  "Vasant Park, Dhansura",
  "Near Sai Temple, Dhansura",
  "Jain Society, Dhansura",
  "Near Bus Stop, Dhansura",
  "Upshar Society, Dhansura",
  "Near Mosque, Dhansura",
  "Near APMC Yard, Dhansura",
  "Gokuldham, Dhansura",
  "Near Circuit House, Dhansura",
  "Near Gandhi Smruti, Dhansura",
  "Ambedkar Nagar, Dhansura",
  "Near Lake, Dhansura",
  "Vallabh Nagar, Dhansura",
  "Near S.T. Depot, Dhansura",
  "Nehru Road, Dhansura",
];

function generateGRNumber(index: number): string {
  return `GR-${1021 + index}`;
}

function generatePhone(index: number): string {
  const base = 9876500000 + index * 37;
  return String(base).slice(0, 10);
}

function generateAadhaar(index: number): string {
  const base = 234567000000 + index * 111;
  return String(base).slice(0, 12);
}

function generateDOB(): string {
  const year = 2010 + Math.floor(Math.random() * 5);
  const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, "0");
  const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function generateAdmissionDate(): string {
  const month = Math.random() > 0.5 ? "04" : "06";
  const year = 2020 + Math.floor(Math.random() * 4);
  const day = String(Math.floor(Math.random() * 20) + 1).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

const standards: Array<{ std: number; div: "A" | "B" }> = [];
for (let s = 6; s <= 8; s++) {
  for (const d of ["A", "B"] as const) {
    standards.push({ std: s, div: d });
  }
}

export const mockStudents: Student[] = studentNames.map((s, i) => ({
  id: `stu-${String(i + 1).padStart(3, "0")}`,
  grNumber: generateGRNumber(i),
  rollNo: (i % 12) + 1,
  name: s.name,
  standard: standards[Math.floor(i / 6) % 6].std,
  division: standards[Math.floor(i / 6) % 6].div,
  gender: s.gender,
  dateOfBirth: generateDOB(),
  aadhaarNo: generateAadhaar(i),
  guardianName: s.guardian,
  mobileNumber: generatePhone(i),
  address: addresses[i % addresses.length],
  category: categories[i],
  admissionDate: generateAdmissionDate(),
}));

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
  {
    employeeCode: "TCH-001",
    fullName: "Vasantbhai R. Patel",
    designation: "Headmaster",
    assignedStandard: 8,
    assignedDivision: "A",
    isClassTeacher: true,
    subjectsTaught: ["Mathematics", "Science"],
    educationalQualification: "M.Sc., B.Ed.",
    phone: "9898012345",
    email: "vasant.patel@aamodara.edu.in",
    joiningDate: "2005-06-15",
    bloodGroup: "B+",
    status: "ACTIVE",
  },
  {
    employeeCode: "TCH-002",
    fullName: "Sonalben K. Thakor",
    designation: "Upper Primary Teacher (Std 6-8)",
    assignedStandard: 7,
    assignedDivision: "A",
    isClassTeacher: true,
    subjectsTaught: ["Gujarati", "Hindi"],
    educationalQualification: "M.A., B.Ed.",
    phone: "9898023456",
    email: "sonal.thakor@aamodara.edu.in",
    joiningDate: "2010-07-01",
    bloodGroup: "A+",
    status: "ACTIVE",
  },
  {
    employeeCode: "TCH-003",
    fullName: "Jignesh M. Dave",
    designation: "Upper Primary Teacher (Std 6-8)",
    assignedStandard: 8,
    assignedDivision: "B",
    isClassTeacher: true,
    subjectsTaught: ["Social Science", "English"],
    educationalQualification: "M.A., B.Ed.",
    phone: "9898034567",
    email: "jignesh.dave@aamodara.edu.in",
    joiningDate: "2012-06-20",
    bloodGroup: "O+",
    status: "ACTIVE",
  },
  {
    employeeCode: "TCH-004",
    fullName: "Kiritbhai S. Jadeja",
    designation: "Upper Primary Teacher (Std 6-8)",
    assignedStandard: 6,
    assignedDivision: "A",
    isClassTeacher: true,
    subjectsTaught: ["Gujarati", "Mathematics"],
    educationalQualification: "B.Sc., B.Ed.",
    phone: "9898045678",
    email: "kirit.jadeja@aamodara.edu.in",
    joiningDate: "2015-07-10",
    bloodGroup: "AB+",
    status: "ACTIVE",
  },
  {
    employeeCode: "TCH-005",
    fullName: "Neha P. Vyas",
    designation: "Upper Primary Teacher (Std 6-8)",
    assignedStandard: 6,
    assignedDivision: "B",
    isClassTeacher: true,
    subjectsTaught: ["Mathematics", "Science"],
    educationalQualification: "M.Sc., B.Ed.",
    phone: "9898056789",
    email: "neha.vyas@aamodara.edu.in",
    joiningDate: "2018-06-25",
    bloodGroup: "A-",
    status: "ACTIVE",
  },
  {
    employeeCode: "TCH-006",
    fullName: "Rameshbhai A. Gamit",
    designation: "Upper Primary Teacher (Std 6-8)",
    assignedStandard: 7,
    assignedDivision: "B",
    isClassTeacher: true,
    subjectsTaught: ["Science", "Social Science"],
    educationalQualification: "B.Sc., P.T.C., B.Ed.",
    phone: "9898067890",
    email: "ramesh.gamit@aamodara.edu.in",
    joiningDate: "2014-07-05",
    bloodGroup: "B-",
    status: "ACTIVE",
  },
  {
    employeeCode: "TCH-007",
    fullName: "Dipikaben V. Chauhan",
    designation: "Primary Teacher (Std 1-5)",
    assignedStandard: null,
    assignedDivision: null,
    isClassTeacher: false,
    subjectsTaught: ["Gujarati", "Hindi", "English"],
    educationalQualification: "M.A., P.T.C.",
    phone: "9898078901",
    email: "dipika.chauhan@aamodara.edu.in",
    joiningDate: "2019-06-18",
    bloodGroup: "O-",
    status: "ACTIVE",
  },
  {
    employeeCode: "TCH-008",
    fullName: "Maheshkumar D. Barot",
    designation: "Special Educator",
    assignedStandard: null,
    assignedDivision: null,
    isClassTeacher: false,
    subjectsTaught: ["Gujarati", "Mathematics"],
    educationalQualification: "M.Ed. (Special Education)",
    phone: "9898089012",
    email: "mahesh.barot@aamodara.edu.in",
    joiningDate: "2021-07-01",
    bloodGroup: "AB-",
    status: "ACTIVE",
  },
  {
    employeeCode: "TCH-009",
    fullName: "Kamlaben M. Thakor",
    designation: "Administrative Clerk",
    assignedStandard: null,
    assignedDivision: null,
    isClassTeacher: false,
    subjectsTaught: [],
    educationalQualification: "B.Com.",
    phone: "9898090123",
    email: "kamla.thakor@aamodara.edu.in",
    joiningDate: "2016-04-10",
    bloodGroup: "B+",
    status: "ACTIVE",
  },
  {
    employeeCode: "TCH-010",
    fullName: "Prakashbhai N. Gamit",
    designation: "Peon/Support Staff",
    assignedStandard: null,
    assignedDivision: null,
    isClassTeacher: false,
    subjectsTaught: [],
    educationalQualification: "SSC",
    phone: "9898101234",
    email: "prakash.gamit@aamodara.edu.in",
    joiningDate: "2020-08-15",
    bloodGroup: "O+",
    status: "ON_LEAVE",
  },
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

const today = new Date();
function dateStr(daysAgo: number): string {
  const d = new Date(today);
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().split("T")[0];
}

function generateAttendance(): DailyAttendance[] {
  const records: DailyAttendance[] = [];
  for (let day = 0; day < 7; day++) {
    const date = dateStr(day);
    mockStudents.forEach((s) => {
      const rand = Math.random();
      const status: "Present" | "Absent" | "Leave" | "Half Day" =
        rand > 0.15 ? "Present" : rand > 0.07 ? "Absent" : rand > 0.03 ? "Leave" : "Half Day";
      records.push({
        id: `att-${day}-${s.id}`,
        studentId: s.id,
        date,
        status,
      });
    });
  }
  return records;
}

export const mockAttendance: DailyAttendance[] = generateAttendance();

export function getAttendanceSummary(date: string): DailyAttendanceSummary[] {
  const summaries: DailyAttendanceSummary[] = [];
  for (const std of [6, 7, 8]) {
    for (const div of ["A", "B"] as const) {
      const students = mockStudents.filter(
        (s) => s.standard === std && s.division === div
      );
      const dayRecords = mockAttendance.filter(
        (a) =>
          a.date === date &&
          students.some((s) => s.id === a.studentId)
      );
      const present = dayRecords.filter((a) => a.status === "Present").length;
      const absent = dayRecords.filter((a) => a.status === "Absent").length;
      const leave = dayRecords.filter((a) => a.status === "Leave").length;
      const halfDay = dayRecords.filter((a) => a.status === "Half Day").length;
      const total = students.length;
      summaries.push({
        date,
        standard: std,
        division: div,
        totalEnrolled: total,
        present,
        absent,
        leave,
        halfDay,
        percentage: total > 0 ? Math.round((present / total) * 100) : 0,
      });
    }
  }
  return summaries;
}

const subjects7 = ["Mathematics", "Science"];
const examTypes: Array<"PAT" | "Quarterly" | "Semester"> = ["PAT", "Quarterly", "Semester"];
const totalMarksMap: Record<string, number> = {
  PAT: 25,
  Quarterly: 50,
  Semester: 100,
};

function generateExamResults(): ExamResult[] {
  const results: ExamResult[] = [];
  const std7Students = mockStudents.filter((s) => s.standard === 7);
  let idx = 0;
  for (const student of std7Students) {
    for (const subject of subjects7) {
      for (const examType of examTypes) {
        const total = totalMarksMap[examType];
        const obtained = Math.floor(Math.random() * (total * 0.4)) + Math.floor(total * 0.5);
        const pct = Math.round((obtained / total) * 100);
        const grade =
          pct >= 91 ? "A1" : pct >= 81 ? "A2" : pct >= 71 ? "B1" : pct >= 61 ? "B2" : pct >= 51 ? "C1" : pct >= 41 ? "C2" : pct >= 33 ? "D" : "E";
        results.push({
          id: `exr-${idx++}`,
          studentId: student.id,
          examType,
          subject,
          totalMarks: total,
          obtainedMarks: obtained,
          percentage: pct,
          grade,
        });
      }
    }
  }
  return results;
}

export const mockExamResults: ExamResult[] = generateExamResults();
