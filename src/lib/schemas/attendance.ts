import { z } from "zod";

export const attendanceStatusEnum = z.enum(["Present", "Absent", "Leave", "Half Day"]);

export const dailyAttendanceSchema = z.object({
  id: z.string().uuid(),
  studentId: z.string().uuid(),
  date: z.string(),
  status: attendanceStatusEnum,
});

export const bulkAttendanceSchema = z.object({
  standard: z.number().int().min(1).max(8),
  division: z.enum(["A", "B"]),
  date: z.string(),
  records: z.array(
    z.object({
      studentId: z.string().uuid(),
      status: attendanceStatusEnum,
    })
  ),
});

export const dailyAttendanceSummarySchema = z.object({
  date: z.string(),
  standard: z.number().int().min(1).max(8),
  division: z.enum(["A", "B"]),
  totalEnrolled: z.number(),
  present: z.number(),
  absent: z.number(),
  leave: z.number(),
  halfDay: z.number(),
  percentage: z.number(),
});

export type AttendanceStatus = z.infer<typeof attendanceStatusEnum>;
export type DailyAttendance = z.infer<typeof dailyAttendanceSchema>;
export type BulkAttendance = z.infer<typeof bulkAttendanceSchema>;
export type DailyAttendanceSummary = z.infer<typeof dailyAttendanceSummarySchema>;
