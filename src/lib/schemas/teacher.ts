import { z } from "zod";

export const designationEnum = z.enum([
  "Headmaster",
  "Primary Teacher (Std 1-5)",
  "Upper Primary Teacher (Std 6-8)",
  "Special Educator",
  "Administrative Clerk",
  "Peon/Support Staff",
]);

export const teacherStatusEnum = z.enum(["ACTIVE", "ON_LEAVE", "DEPUTATION", "RETIRED"]);

export const bloodGroupEnum = z.enum(["A+", "B+", "O+", "AB+", "A-", "B-", "O-", "AB-"]);

export const teacherSchema = z.object({
  id: z.string().uuid(),
  employeeCode: z.string().min(1, "Employee code is required"),
  fullName: z.string().min(2, "Name must be at least 2 characters"),
  designation: designationEnum,
  assignedStandard: z.number().int().min(1).max(8).nullable(),
  assignedDivision: z.enum(["A", "B"]).nullable(),
  isClassTeacher: z.boolean(),
  subjectsTaught: z.array(z.string()).min(1, "At least one subject is required"),
  educationalQualification: z.string().min(1, "Qualification is required"),
  phone: z
    .string()
    .regex(/^[6-9]\d{9}$/, "Must be a valid 10-digit Indian mobile number"),
  email: z.string().email("Must be a valid email address"),
  joiningDate: z.string().min(1),
  bloodGroup: bloodGroupEnum.optional(),
  status: teacherStatusEnum,
});

export type Teacher = z.infer<typeof teacherSchema>;
export type Designation = z.infer<typeof designationEnum>;
export type TeacherStatus = z.infer<typeof teacherStatusEnum>;
export type BloodGroup = z.infer<typeof bloodGroupEnum>;
