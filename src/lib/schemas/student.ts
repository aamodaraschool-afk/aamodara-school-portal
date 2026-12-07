import { z } from "zod";

export const studentSchema = z.object({
  id: z.string().uuid(),
  grNumber: z.string().min(1, "GR Number is required"),
  rollNo: z.number().int().min(1),
  name: z.string().min(2, "Name must be at least 2 characters"),
  standard: z.number().int().min(1).max(8),
  division: z.enum(["A", "B"]),
  gender: z.enum(["M", "F"]),
  dateOfBirth: z.string(),
  aadhaarNo: z.string().length(12, "Aadhaar must be 12 digits"),
  guardianName: z.string().min(2),
  mobileNumber: z.string().length(10, "Mobile must be 10 digits"),
  address: z.string().min(5),
  category: z.enum(["General", "SC", "ST", "OBC", "EWS"]),
  admissionDate: z.string(),
});

export type Student = z.infer<typeof studentSchema>;
