import { z } from "zod";

export const examTypeEnum = z.enum(["PAT", "Quarterly", "Semester"]);

export const examResultSchema = z.object({
  id: z.string().uuid(),
  studentId: z.string().uuid(),
  examType: examTypeEnum,
  subject: z.string(),
  totalMarks: z.number(),
  obtainedMarks: z.number(),
  percentage: z.number(),
  grade: z.string(),
});

export const examEntrySchema = z.object({
  studentId: z.string().uuid(),
  obtainedMarks: z.number().min(0),
});

export const examSheetSchema = z.object({
  standard: z.number().int().min(1).max(8),
  subject: z.string(),
  examType: examTypeEnum,
  totalMarks: z.number(),
  entries: z.array(examEntrySchema),
});

export type ExamType = z.infer<typeof examTypeEnum>;
export type ExamResult = z.infer<typeof examResultSchema>;
export type ExamEntry = z.infer<typeof examEntrySchema>;
export type ExamSheet = z.infer<typeof examSheetSchema>;
