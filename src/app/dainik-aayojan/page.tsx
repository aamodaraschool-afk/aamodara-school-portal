"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  FlaskConical,
  GraduationCap,
  ListChecks,
  Printer,
  Search,
  Sigma,
  TrendingUp,
  Undo2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import std6Maths from "@/data/dainik-aayojan/std6-maths.json";
import std6Science from "@/data/dainik-aayojan/std6-science.json";
import std7Maths from "@/data/dainik-aayojan/std7-maths.json";
import std7Science from "@/data/dainik-aayojan/std7-science.json";
import std8Maths from "@/data/dainik-aayojan/std8-maths.json";
import std8Science from "@/data/dainik-aayojan/std8-science.json";

export interface DainikAayojanEntry {
  id: string;
  standard: number;
  subject: "Mathematics" | "Science";
  semester: number;
  unitNumber: number;
  unitName: string;
  subTopic: string;
  periodNo: string;
  loCode: string;
  learningOutcome: string;
  teachingPoints: string;
  activityAndTlm: string;
  evaluation: string;
  dateTaught: string;
}

const STANDARDS = [6, 7, 8] as const;
const SUBJECTS = ["Mathematics", "Science"] as const;

type Standard = (typeof STANDARDS)[number];
type Subject = (typeof SUBJECTS)[number];
type TabId = "today" | "syllabus" | "progress";
type SubjectFilter = "All" | Subject;
type StatusFilter = "All" | "Taught" | "Pending";
type SemesterFilter = "All" | 1 | 2;
type UnitFilter = "All" | number;

const STORAGE_KEY = "aamodara_dainik_aayojan_logs";
const LEGACY_STORAGE_KEY = "dainik-aayojan-taught-dates-v1";
const MAX_DAY = 125;

const ENTRIES_BY_CLASS: Record<Standard, Record<Subject, DainikAayojanEntry[]>> = {
  6: {
    Mathematics: std6Maths as unknown as DainikAayojanEntry[],
    Science: std6Science as unknown as DainikAayojanEntry[],
  },
  7: {
    Mathematics: std7Maths as unknown as DainikAayojanEntry[],
    Science: std7Science as unknown as DainikAayojanEntry[],
  },
  8: {
    Mathematics: std8Maths as unknown as DainikAayojanEntry[],
    Science: std8Science as unknown as DainikAayojanEntry[],
  },
};

const ALL_ENTRIES: DainikAayojanEntry[] = STANDARDS.flatMap((standard) =>
  SUBJECTS.flatMap((subject) => ENTRIES_BY_CLASS[standard][subject]),
);

interface StandardTheme {
  border: string;
  chip: string;
  text: string;
  bar: string;
  soft: string;
}

const STANDARD_THEME: Record<Standard, StandardTheme> = {
  6: {
    border: "border-t-blue-600",
    chip: "bg-blue-50 text-blue-700 border border-blue-200",
    text: "text-blue-700",
    bar: "bg-blue-500",
    soft: "bg-blue-50",
  },
  7: {
    border: "border-t-emerald-600",
    chip: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    text: "text-emerald-700",
    bar: "bg-emerald-500",
    soft: "bg-emerald-50",
  },
  8: {
    border: "border-t-indigo-600",
    chip: "bg-indigo-50 text-indigo-700 border border-indigo-200",
    text: "text-indigo-700",
    bar: "bg-indigo-500",
    soft: "bg-indigo-50",
  },
};

const TABS = [
  { id: "today", label: "આજનું આયોજન", icon: CalendarDays },
  { id: "syllabus", label: "સંપૂર્ણ અભ્યાસક્રમ", icon: BookOpen },
  { id: "progress", label: "પ્રગતિ & પ્રિન્ટ", icon: TrendingUp },
] as const satisfies ReadonlyArray<{ id: TabId; label: string; icon: LucideIcon }>;

function subjectGu(subject: Subject): string {
  return subject === "Mathematics" ? "ગણિત" : "વિજ્ઞાન";
}

function SubjectGlyph({ subject, size = 14 }: { subject: Subject; size?: number }) {
  if (subject === "Mathematics") return <Sigma size={size} />;
  return <FlaskConical size={size} />;
}

function todayISO(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function resolveTaughtDate(
  entry: DainikAayojanEntry,
  taughtDates: Record<string, string>,
): string {
  return taughtDates[entry.id] ?? entry.dateTaught ?? "";
}

function parseStoredDates(raw: string | null): Record<string, string> {
  if (!raw) return {};
  try {
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return {};
    }
    const record = parsed as Record<string, unknown>;
    const result: Record<string, string> = {};
    for (const [key, value] of Object.entries(record)) {
      if (typeof value === "string" && value.length > 0) result[key] = value;
    }
    return result;
  } catch {
    return {};
  }
}

type TaughtDates = Record<string, string>;

const EMPTY_TAUGHT_DATES: TaughtDates = {};
let taughtDatesCache: TaughtDates | null = null;
const taughtDatesListeners = new Set<() => void>();

function readStoredTaughtDates(): TaughtDates {
  try {
    const primary = localStorage.getItem(STORAGE_KEY);
    const fallback = localStorage.getItem(LEGACY_STORAGE_KEY);
    const parsed = parseStoredDates(primary ?? fallback);
    if (!primary && fallback && Object.keys(parsed).length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return {};
  }
}

function getTaughtDatesSnapshot(): TaughtDates {
  if (typeof window === "undefined") return EMPTY_TAUGHT_DATES;
  if (taughtDatesCache === null) taughtDatesCache = readStoredTaughtDates();
  return taughtDatesCache;
}

function getTaughtDatesServerSnapshot(): TaughtDates {
  return EMPTY_TAUGHT_DATES;
}

function subscribeTaughtDates(listener: () => void): () => void {
  taughtDatesListeners.add(listener);
  return () => {
    taughtDatesListeners.delete(listener);
  };
}

function writeTaughtDates(updater: (previous: TaughtDates) => TaughtDates): void {
  const next = updater(getTaughtDatesSnapshot());
  taughtDatesCache = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // storage unavailable — keep working in memory
  }
  for (const listener of taughtDatesListeners) listener();
}

function cycleIndexForDay(dayNumber: number): number {
  const isOdd = dayNumber % 2 === 1;
  return Math.max(0, Math.floor((dayNumber - (isOdd ? 1 : 2)) / 2));
}

export default function DainikAayojanPage() {
  const [tab, setTab] = useState<TabId>("today");
  const [dayNumber, setDayNumber] = useState<number>(1);
  const taughtDates = useSyncExternalStore(
    subscribeTaughtDates,
    getTaughtDatesSnapshot,
    getTaughtDatesServerSnapshot,
  );

  const setDateTaught = (id: string, date: string) => {
    writeTaughtDates((previous) => {
      const next = { ...previous };
      if (date) next[id] = date;
      else delete next[id];
      return next;
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const changeDay = (next: number) => {
    setDayNumber(Math.min(MAX_DAY, Math.max(1, Math.round(next))));
  };

  return (
    <div className="-mx-3 -mt-3 md:mx-0 md:mt-0 print:m-0">
      <div className="print:hidden">
        <AppHeader onPrint={handlePrint} />

        <div className="px-3 pb-28 pt-3 md:px-4 md:pb-8 md:pt-4">
          <DesktopTabBar tab={tab} onChange={setTab} />

          {tab === "today" && (
            <TodayView
              dayNumber={dayNumber}
              onDayChange={changeDay}
              taughtDates={taughtDates}
              onSetDate={setDateTaught}
            />
          )}

          {tab === "syllabus" && (
            <SyllabusView taughtDates={taughtDates} onSetDate={setDateTaught} />
          )}

          {tab === "progress" && (
            <ProgressView taughtDates={taughtDates} onPrint={handlePrint} />
          )}

          <footer className="mt-8 text-center text-[11px] leading-relaxed text-slate-400">
            Created by{" "}
            <span className="font-bold text-slate-500">ANU Education</span> • Shailendrasinh Rathod
          </footer>
        </div>

        <BottomTabBar tab={tab} onChange={setTab} />
      </div>

      <PrintSheet dayNumber={dayNumber} taughtDates={taughtDates} />
    </div>
  );
}

function AppHeader({ onPrint }: { onPrint: () => void }) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex items-center justify-between gap-3 px-3 py-3 md:px-4">
        <div className="min-w-0">
          <p className="truncate text-[11px] font-bold uppercase tracking-wide text-emerald-700">
            શ્રી આમોદરા પ્રાથમિક શાળા
          </p>
          <h1 className="truncate text-base font-extrabold leading-tight text-slate-900 md:text-lg">
            દૈનિક તાસવાર આયોજન
          </h1>
          <p className="truncate text-[11px] text-slate-500">
            શિક્ષક: શૈલેન્દ્રસિંહ રાઠોડ
          </p>
        </div>
        <button
          type="button"
          onClick={onPrint}
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-slate-800 active:bg-slate-950"
          aria-label="Print A4 sheet"
        >
          <span aria-hidden="true">🖨️</span>
          <span>A4 Print</span>
        </button>
      </div>
    </header>
  );
}

function BottomTabBar({
  tab,
  onChange,
}: {
  tab: TabId;
  onChange: (next: TabId) => void;
}) {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <div className="grid grid-cols-3">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-bold leading-tight transition-colors ${
                active
                  ? "bg-emerald-50 text-emerald-700"
                  : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <Icon size={20} strokeWidth={active ? 2.4 : 2} />
              <span className="text-center">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function DesktopTabBar({
  tab,
  onChange,
}: {
  tab: TabId;
  onChange: (next: TabId) => void;
}) {
  return (
    <div
      role="tablist"
      aria-label="Sections"
      className="mb-3 hidden rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm md:grid md:grid-cols-3"
    >
      {TABS.map(({ id, label, icon: Icon }) => {
        const active = tab === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(id)}
            className={`flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-3 text-sm font-bold transition-colors ${
              active
                ? "bg-slate-900 text-white"
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-700"
            }`}
          >
            <Icon size={17} />
            {label}
          </button>
        );
      })}
    </div>
  );
}

interface TodayViewProps {
  dayNumber: number;
  onDayChange: (next: number) => void;
  taughtDates: Record<string, string>;
  onSetDate: (id: string, date: string) => void;
}

function TodayView({ dayNumber, onDayChange, taughtDates, onSetDate }: TodayViewProps) {
  const isOdd = dayNumber % 2 === 1;
  const subject: Subject = isOdd ? "Mathematics" : "Science";
  const cycleIndex = cycleIndexForDay(dayNumber);

  const cards = useMemo(() => {
    return STANDARDS.flatMap((standard) => {
      const list = ENTRIES_BY_CLASS[standard][subject];
      if (list.length === 0) return [];
      const index = cycleIndex % list.length;
      return [
        {
          standard,
          entry: list[index],
          total: list.length,
          position: index + 1,
        },
      ];
    });
  }, [subject, cycleIndex]);

  return (
    <section className="space-y-3">
      <DayStepper dayNumber={dayNumber} onDayChange={onDayChange} isOdd={isOdd} />

      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <CalendarDays size={18} className="text-emerald-600" />
            આજનું આયોજન
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {isOdd ? "Odd Day" : "Even Day"} · {subjectGu(subject)} · દિવસ {dayNumber}
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1.5 text-[11px] font-bold text-white">
          <SubjectGlyph subject={subject} size={13} />
          {subjectGu(subject)}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {cards.map(({ standard, entry, total, position }) => (
          <ClassroomActionCard
            key={entry.id}
            standard={standard}
            entry={entry}
            total={total}
            position={position}
            dateTaught={resolveTaughtDate(entry, taughtDates)}
            onSetDate={onSetDate}
          />
        ))}
      </div>
    </section>
  );
}

function DayStepper({
  dayNumber,
  onDayChange,
  isOdd,
}: {
  dayNumber: number;
  onDayChange: (next: number) => void;
  isOdd: boolean;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
      <div className="flex items-stretch gap-2">
        <button
          type="button"
          onClick={() => onDayChange(dayNumber - 1)}
          disabled={dayNumber <= 1}
          className="flex min-h-[52px] flex-1 items-center justify-center gap-1 rounded-xl bg-slate-100 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-200 active:bg-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={18} /> Prev
        </button>

        <div className="flex w-24 flex-col items-center justify-center">
          <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
            દિવસ ક્રમાંક
          </span>
          <select
            value={dayNumber}
            onChange={(e) => onDayChange(Number(e.target.value))}
            aria-label="Day number"
            className="w-full appearance-none bg-transparent text-center text-2xl font-extrabold text-slate-900 focus:outline-none"
          >
            {Array.from({ length: MAX_DAY }, (_, index) => index + 1).map((day) => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
          </select>
          <span className="text-[10px] font-medium text-slate-400">1 – {MAX_DAY}</span>
        </div>

        <button
          type="button"
          onClick={() => onDayChange(dayNumber + 1)}
          disabled={dayNumber >= MAX_DAY}
          className="flex min-h-[52px] flex-1 items-center justify-center gap-1 rounded-xl bg-slate-900 text-sm font-bold text-white transition-colors hover:bg-slate-800 active:bg-slate-950 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next + <ChevronRight size={18} />
        </button>
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onDayChange(1)}
          className={`min-h-[48px] rounded-xl border px-2 py-2 text-xs font-bold transition-colors ${
            isOdd
              ? "border-blue-300 bg-blue-50 text-blue-800"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          Day 1: Odd
          <span className="mt-0.5 block text-[10px] font-semibold opacity-80">ગણિત</span>
        </button>
        <button
          type="button"
          onClick={() => onDayChange(2)}
          className={`min-h-[48px] rounded-xl border px-2 py-2 text-xs font-bold transition-colors ${
            !isOdd
              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
              : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          }`}
        >
          Day 2: Even
          <span className="mt-0.5 block text-[10px] font-semibold opacity-80">વિજ્ઞાન</span>
        </button>
      </div>
    </div>
  );
}

interface ClassroomActionCardProps {
  standard: Standard;
  entry: DainikAayojanEntry;
  total: number;
  position: number;
  dateTaught: string;
  onSetDate: (id: string, date: string) => void;
}

function ClassroomActionCard({
  standard,
  entry,
  total,
  position,
  dateTaught,
  onSetDate,
}: ClassroomActionCardProps) {
  const theme = STANDARD_THEME[standard];

  return (
    <article
      className={`flex flex-col rounded-2xl border border-slate-200 border-t-4 bg-white p-4 shadow-sm ${theme.border}`}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${theme.chip}`}
        >
          <GraduationCap size={13} />
          ધોરણ {standard}
        </span>
        <span className="text-[11px] font-semibold text-slate-400">
          વિષય {position}/{total}
        </span>
      </div>

      <p className={`mt-2 flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide ${theme.text}`}>
        <SubjectGlyph subject={entry.subject} />
        {subjectGu(entry.subject)} · એકમ {entry.unitNumber}
      </p>

      <h3 className="mt-1 text-base font-bold leading-snug text-slate-900">
        {entry.subTopic}
      </h3>
      <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">{entry.unitName}</p>

      <div className="mt-3 space-y-2">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
            શિક્ષણ બિંદુઓ
          </p>
          <p className="mt-1 text-sm leading-relaxed text-slate-700">
            {entry.teachingPoints || "—"}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
            પ્રવૃત્તિ અને TLM
          </p>
          <p className="mt-1 text-sm leading-relaxed text-slate-700">
            {entry.activityAndTlm || "—"}
          </p>
        </div>
      </div>

      <div className="mt-3 space-y-2">
        <AccordionSection title="અધ્યયન નિષ્પત્તિ (LO)" icon={BookOpen}>
          <span className="mb-1.5 inline-flex rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">
            {entry.loCode}
          </span>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {entry.learningOutcome || "—"}
          </p>
        </AccordionSection>

        <AccordionSection title="મૂલ્યાંકન (Evaluation)" icon={ListChecks}>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
            {entry.evaluation || "—"}
          </p>
        </AccordionSection>
      </div>

      <div className="mt-4 border-t border-slate-100 pt-3">
        <MarkTaughtControl
          id={entry.id}
          dateTaught={dateTaught}
          onSetDate={onSetDate}
        />
      </div>
    </article>
  );
}

function AccordionSection({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors hover:bg-slate-50"
      >
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
          <Icon size={14} className="text-slate-400" />
          {title}
        </span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && <div className="border-t border-slate-100 px-3 py-2.5">{children}</div>}
    </div>
  );
}

function MarkTaughtControl({
  id,
  dateTaught,
  onSetDate,
}: {
  id: string;
  dateTaught: string;
  onSetDate: (id: string, date: string) => void;
}) {
  const [editing, setEditing] = useState(false);

  if (!dateTaught) {
    return (
      <button
        type="button"
        onClick={() => onSetDate(id, todayISO())}
        className="flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 text-sm font-bold text-white transition-colors hover:bg-emerald-700 active:bg-emerald-800"
      >
        <CheckCircle2 size={18} />
        ✓ આજે કરાવ્યું (Mark Taught Today)
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5">
        <span className="inline-flex min-w-0 items-center gap-1.5 text-sm font-bold text-emerald-800">
          <CheckCircle2 size={16} className="shrink-0" />
          <span className="truncate">✓ કરાવેલ: {dateTaught}</span>
        </span>
        <button
          type="button"
          onClick={() => setEditing((value) => !value)}
          className="shrink-0 rounded-md px-1.5 py-1 text-[11px] font-bold text-emerald-700 underline underline-offset-2 transition-colors hover:text-emerald-900"
        >
          Undo / Edit Date
        </button>
      </div>

      {editing && (
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            type="date"
            value={dateTaught}
            onChange={(e) => onSetDate(id, e.target.value)}
            aria-label="Date taught"
            className="min-h-[42px] flex-1 rounded-lg border border-slate-200 bg-white px-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
          <button
            type="button"
            onClick={() => {
              onSetDate(id, "");
              setEditing(false);
            }}
            className="inline-flex min-h-[42px] items-center justify-center gap-1 rounded-lg bg-rose-50 px-3 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-100"
          >
            <Undo2 size={14} /> Undo
          </button>
        </div>
      )}
    </div>
  );
}

interface SyllabusViewProps {
  taughtDates: Record<string, string>;
  onSetDate: (id: string, date: string) => void;
}

function SyllabusView({ taughtDates, onSetDate }: SyllabusViewProps) {
  const [standard, setStandard] = useState<Standard>(6);
  const [subject, setSubject] = useState<SubjectFilter>("All");
  const [semester, setSemester] = useState<SemesterFilter>("All");
  const [unit, setUnit] = useState<UnitFilter>("All");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const mergedEntries = useMemo<DainikAayojanEntry[]>(
    () =>
      ALL_ENTRIES.map((entry) => ({
        ...entry,
        dateTaught: resolveTaughtDate(entry, taughtDates),
      })),
    [taughtDates],
  );

  const baseForFilters = useMemo(
    () =>
      mergedEntries.filter((entry) => {
        if (entry.standard !== standard) return false;
        if (subject !== "All" && entry.subject !== subject) return false;
        if (semester !== "All" && entry.semester !== semester) return false;
        return true;
      }),
    [mergedEntries, standard, subject, semester],
  );

  const unitOptions = useMemo(() => {
    const map = new Map<number, string>();
    for (const entry of baseForFilters) {
      if (!map.has(entry.unitNumber)) map.set(entry.unitNumber, entry.unitName);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [baseForFilters]);

  const effectiveUnit: UnitFilter =
    unit !== "All" && !unitOptions.some(([number]) => number === unit) ? "All" : unit;

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return baseForFilters.filter((entry) => {
      if (effectiveUnit !== "All" && entry.unitNumber !== effectiveUnit) return false;
      if (statusFilter === "Taught" && !entry.dateTaught) return false;
      if (statusFilter === "Pending" && entry.dateTaught) return false;
      if (!query) return true;
      const haystack = [
        entry.unitName,
        entry.subTopic,
        entry.loCode,
        entry.learningOutcome,
        entry.teachingPoints,
        entry.activityAndTlm,
        entry.evaluation,
        entry.periodNo,
        String(entry.unitNumber),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });
  }, [baseForFilters, effectiveUnit, statusFilter, search]);

  const taughtCount = baseForFilters.filter((entry) => entry.dateTaught).length;

  return (
    <section className="space-y-3">
      <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
            <BookOpen size={18} className="text-emerald-600" />
            સંપૂર્ણ અભ્યાસક્રમ
          </h2>
          <span className="text-[11px] font-bold text-slate-400">
            {taughtCount}/{baseForFilters.length} પૂર્ણ
          </span>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {STANDARDS.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setStandard(value);
                setUnit("All");
              }}
              className={`min-h-[44px] rounded-xl border text-sm font-bold transition-colors ${
                standard === value
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              ધોરણ {value}
            </button>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-3 gap-2">
          {(["All", ...SUBJECTS] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setSubject(value)}
              className={`min-h-[42px] rounded-xl border text-xs font-bold transition-colors ${
                subject === value
                  ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {value === "All" ? "બધા" : subjectGu(value)}
            </button>
          ))}
        </div>

        <div className="relative mt-2">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="વિષય, એકમ, LO કે શબ્દ શોધો..."
            className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
          />
        </div>

        <div className="mt-2 grid grid-cols-2 gap-2">
          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-slate-500">સત્ર</span>
            <div className="relative">
              <select
                value={semester}
                onChange={(e) =>
                  setSemester(e.target.value === "All" ? "All" : (Number(e.target.value) as 1 | 2))
                }
                className="min-h-[44px] w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
              >
                <option value="All">બધા સત્ર</option>
                <option value={1}>સત્ર 1</option>
                <option value={2}>સત્ર 2</option>
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1 block text-[11px] font-semibold text-slate-500">એકમ</span>
            <div className="relative">
              <select
                value={effectiveUnit}
                onChange={(e) =>
                  setUnit(e.target.value === "All" ? "All" : Number(e.target.value))
                }
                className="min-h-[44px] w-full appearance-none rounded-xl border border-slate-200 bg-white px-3 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-200"
              >
                <option value="All">બધા એકમ</option>
                {unitOptions.map(([number, name]) => (
                  <option key={number} value={number}>
                    {number}. {name.length > 24 ? `${name.slice(0, 24)}…` : name}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={14}
                className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </label>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-2">
          {(["All", "Pending", "Taught"] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setStatusFilter(value)}
              className={`min-h-[40px] rounded-xl border text-xs font-bold transition-colors ${
                statusFilter === value
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {value === "All" ? "બધા" : value === "Pending" ? "બાકી" : "પૂર્ણ"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 px-1">
        <p className="text-[11px] font-semibold text-slate-500">
          {filtered.length} પાઠ દર્શાવ્યા
        </p>
        <button
          type="button"
          onClick={() => {
            setSubject("All");
            setSemester("All");
            setUnit("All");
            setSearch("");
            setStatusFilter("All");
          }}
          className="text-[11px] font-bold text-emerald-700 underline underline-offset-2"
        >
          ફિલ્ટર સાફ કરો
        </button>
      </div>

      <div className="space-y-2">
        {filtered.map((entry) => (
          <SyllabusEntryCard
            key={entry.id}
            entry={entry}
            expanded={expandedId === entry.id}
            onToggle={() =>
              setExpandedId((current) => (current === entry.id ? null : entry.id))
            }
            onSetDate={onSetDate}
          />
        ))}
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">
            આ ફિલ્ટર માટે કોઈ પાઠ મળ્યો નથી.
          </div>
        )}
      </div>
    </section>
  );
}

function SyllabusEntryCard({
  entry,
  expanded,
  onToggle,
  onSetDate,
}: {
  entry: DainikAayojanEntry;
  expanded: boolean;
  onToggle: () => void;
  onSetDate: (id: string, date: string) => void;
}) {
  const theme = STANDARD_THEME[entry.standard as Standard];
  const taught = Boolean(entry.dateTaught);

  return (
    <div
      className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${
        taught ? "border-emerald-200" : "border-slate-200"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        className="flex w-full items-start gap-3 p-3 text-left transition-colors hover:bg-slate-50"
      >
        <span
          className={`mt-0.5 inline-flex min-w-9 shrink-0 items-center justify-center rounded-lg px-2 py-1 text-xs font-bold ${theme.chip}`}
        >
          {entry.periodNo}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
              એકમ {entry.unitNumber}
            </span>
            <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-700">
              {entry.loCode}
            </span>
            {taught && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                <CheckCircle2 size={10} /> પૂર્ણ
              </span>
            )}
          </span>
          <span className="mt-1 block text-sm font-bold leading-snug text-slate-800">
            {entry.subTopic}
          </span>
          <span className="mt-0.5 block truncate text-[11px] text-slate-400">
            {entry.unitName}
          </span>
        </span>
        <ChevronDown
          size={16}
          className={`mt-1 shrink-0 text-slate-400 transition-transform ${
            expanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {expanded && (
        <div className="space-y-3 border-t border-slate-100 px-3 py-3">
          <DetailBlock label="શિક્ષણ બિંદુઓ" value={entry.teachingPoints} />
          <DetailBlock label="પ્રવૃત્તિ અને TLM" value={entry.activityAndTlm} />
          <DetailBlock label="અધ્યયન નિષ્પત્તિ (LO)" value={entry.learningOutcome} />
          <DetailBlock label="મૂલ્યાંકન (Evaluation)" value={entry.evaluation} />
          <MarkTaughtControl
            id={entry.id}
            dateTaught={entry.dateTaught}
            onSetDate={onSetDate}
          />
        </div>
      )}
    </div>
  );
}

function DetailBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{label}</p>
      <p className="mt-0.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
        {value || "—"}
      </p>
    </div>
  );
}

interface SubjectProgress {
  subject: Subject;
  total: number;
  taught: number;
  pending: number;
  pct: number;
}

interface StandardProgress {
  standard: Standard;
  total: number;
  taught: number;
  pending: number;
  pct: number;
  subjects: SubjectProgress[];
}

function ProgressView({
  taughtDates,
  onPrint,
}: {
  taughtDates: Record<string, string>;
  onPrint: () => void;
}) {
  const progress = useMemo<StandardProgress[]>(() => {
    return STANDARDS.map((standard) => {
      const subjects = SUBJECTS.map<SubjectProgress>((subject) => {
        const list = ENTRIES_BY_CLASS[standard][subject];
        const taught = list.filter((entry) =>
          Boolean(resolveTaughtDate(entry, taughtDates)),
        ).length;
        return {
          subject,
          total: list.length,
          taught,
          pending: list.length - taught,
          pct: list.length > 0 ? Math.round((taught / list.length) * 100) : 0,
        };
      });
      const total = subjects.reduce((sum, row) => sum + row.total, 0);
      const taught = subjects.reduce((sum, row) => sum + row.taught, 0);
      return {
        standard,
        total,
        taught,
        pending: total - taught,
        pct: total > 0 ? Math.round((taught / total) * 100) : 0,
        subjects,
      };
    });
  }, [taughtDates]);

  const overall = useMemo(() => {
    const total = ALL_ENTRIES.length;
    const taught = ALL_ENTRIES.filter((entry) =>
      Boolean(resolveTaughtDate(entry, taughtDates)),
    ).length;
    return {
      total,
      taught,
      pending: total - taught,
      pct: total > 0 ? Math.round((taught / total) * 100) : 0,
    };
  }, [taughtDates]);

  const recent = useMemo(() => {
    return ALL_ENTRIES.map((entry) => ({
      entry,
      date: resolveTaughtDate(entry, taughtDates),
    }))
      .filter((row) => row.date.length > 0)
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 10);
  }, [taughtDates]);

  return (
    <section className="space-y-3">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
              <TrendingUp size={18} className="text-emerald-600" />
              પ્રગતિ સારાંશ
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-500">
              ધોરણ 6–8 · ગણિત અને વિજ્ઞાન
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-extrabold leading-none text-emerald-700">{overall.pct}%</p>
            <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">પૂર્ણ</p>
          </div>
        </div>

        <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-emerald-500 transition-all"
            style={{ width: `${overall.pct}%` }}
          />
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <StatTile icon={BookOpen} label="કુલ પાઠ" value={overall.total} tone="text-blue-700" />
          <StatTile icon={CheckCircle2} label="પૂર્ણ" value={overall.taught} tone="text-emerald-700" />
          <StatTile icon={Clock} label="બાકી" value={overall.pending} tone="text-amber-700" />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {progress.map((row) => {
          const theme = STANDARD_THEME[row.standard];
          return (
            <div
              key={row.standard}
              className={`rounded-2xl border border-slate-200 border-t-4 bg-white p-4 shadow-sm ${theme.border}`}
            >
              <div className="flex items-center justify-between">
                <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${theme.chip}`}>
                  <GraduationCap size={13} /> ધોરણ {row.standard}
                </span>
                <span className="text-sm font-extrabold text-slate-800">{row.pct}%</span>
              </div>

              <div className="mt-3 space-y-3">
                {row.subjects.map((sub) => (
                  <div key={sub.subject}>
                    <div className="flex items-center justify-between text-[11px] font-semibold">
                      <span className="inline-flex items-center gap-1 text-slate-600">
                        <SubjectGlyph subject={sub.subject} />
                        {subjectGu(sub.subject)}
                      </span>
                      <span className="text-slate-400">
                        {sub.taught}/{sub.total}
                      </span>
                    </div>
                    <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full rounded-full ${theme.bar} transition-all`}
                        style={{ width: `${sub.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {recent.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
            <Clock size={15} className="text-emerald-600" />
            તાજેતરમાં પૂર્ણ થયેલા પાઠ
          </h3>
          <ul className="mt-2 divide-y divide-slate-100">
            {recent.map(({ entry, date }) => (
              <li key={entry.id} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-700">
                    ધોરણ {entry.standard} · {entry.subTopic}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {subjectGu(entry.subject)} · એકમ {entry.unitNumber}
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">
                  {date}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-2xl border-2 border-slate-300 bg-white p-4 shadow-sm md:p-6">
        <div className="border-b-2 border-slate-300 pb-3 text-center">
          <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
            શ્રી આમોદરા પ્રાથમિક શાળા
          </p>
          <h3 className="mt-0.5 text-lg font-extrabold text-slate-900">
            દૈનિક તાસવાર આયોજન — પ્રગતિ રજિસ્ટર
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-500">
            તા. ધનસુરા, જિ. અરવલ્લી · શિક્ષક: શૈલેન્દ્રસિંહ રાઠોડ
          </p>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-600">
                <th className="border border-slate-200 px-2 py-2 font-bold">ધોરણ</th>
                <th className="border border-slate-200 px-2 py-2 font-bold">વિષય</th>
                <th className="border border-slate-200 px-2 py-2 font-bold">કુલ</th>
                <th className="border border-slate-200 px-2 py-2 font-bold">પૂર્ણ</th>
                <th className="border border-slate-200 px-2 py-2 font-bold">બાકી</th>
                <th className="border border-slate-200 px-2 py-2 font-bold">%</th>
              </tr>
            </thead>
            <tbody>
              {progress.flatMap((row) =>
                row.subjects.map((sub) => (
                  <tr key={`${row.standard}-${sub.subject}`}>
                    <td className="border border-slate-200 px-2 py-1.5 font-semibold text-slate-700">
                      {row.standard}
                    </td>
                    <td className="border border-slate-200 px-2 py-1.5 text-slate-700">
                      {subjectGu(sub.subject)}
                    </td>
                    <td className="border border-slate-200 px-2 py-1.5 text-slate-600">{sub.total}</td>
                    <td className="border border-slate-200 px-2 py-1.5 font-semibold text-emerald-700">
                      {sub.taught}
                    </td>
                    <td className="border border-slate-200 px-2 py-1.5 text-amber-700">{sub.pending}</td>
                    <td className="border border-slate-200 px-2 py-1.5 font-semibold text-slate-700">
                      {sub.pct}%
                    </td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-6 text-center text-xs font-semibold text-slate-600">
          <div className="border-t border-slate-400 pt-2">વિષય શિક્ષકની સહી</div>
          <div className="border-t border-slate-400 pt-2">આચાર્યશ્રીની સહી</div>
        </div>

        <p className="mt-5 border-t border-slate-200 pt-2 text-center text-[10px] text-slate-400">
          Created by ANU Education • Shailendrasinh Rathod
        </p>

        <button
          type="button"
          onClick={onPrint}
          className="mt-4 flex w-full min-h-[46px] items-center justify-center gap-2 rounded-xl bg-slate-900 text-sm font-bold text-white transition-colors hover:bg-slate-800 active:bg-slate-950"
        >
          <Printer size={16} /> A4 રજિસ્ટર પ્રિન્ટ કરો
        </button>
      </div>
    </section>
  );
}

function StatTile({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  tone: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 px-2 py-2 text-center">
      <Icon size={16} className={`mx-auto ${tone}`} />
      <p className="mt-1 text-lg font-extrabold leading-none text-slate-800">{value}</p>
      <p className="mt-1 text-[10px] font-semibold text-slate-500">{label}</p>
    </div>
  );
}

function PrintSheet({
  dayNumber,
  taughtDates,
}: {
  dayNumber: number;
  taughtDates: Record<string, string>;
}) {
  const isOdd = dayNumber % 2 === 1;
  const subject: Subject = isOdd ? "Mathematics" : "Science";
  const cycleIndex = cycleIndexForDay(dayNumber);

  const cards = STANDARDS.flatMap((standard) => {
    const list = ENTRIES_BY_CLASS[standard][subject];
    if (list.length === 0) return [];
    const index = cycleIndex % list.length;
    return [{ standard, entry: list[index] }];
  });

  const summary = STANDARDS.flatMap((standard) =>
    SUBJECTS.map((sub) => {
      const list = ENTRIES_BY_CLASS[standard][sub];
      const taught = list.filter((entry) =>
        Boolean(resolveTaughtDate(entry, taughtDates)),
      ).length;
      return {
        standard,
        subject: sub,
        total: list.length,
        taught,
        pending: list.length - taught,
        pct: list.length > 0 ? Math.round((taught / list.length) * 100) : 0,
      };
    }),
  );

  return (
    <div className="hidden print:block text-slate-900">
      <div className="border-b-2 border-slate-800 pb-2 text-center">
        <h1 className="text-xl font-extrabold">શ્રી આમોદરા પ્રાથમિક શાળા</h1>
        <p className="text-[11px]">તા. ધનસુરા, જિ. અરવલ્લી</p>
        <h2 className="mt-1 text-base font-bold">
          દૈનિક તાસવાર આયોજન — દિવસ {dayNumber} ({isOdd ? "Odd" : "Even"} ·{" "}
          {subjectGu(subject)})
        </h2>
        <p className="text-[11px]">શિક્ષક: શૈલેન્દ્રસિંહ રાઠોડ</p>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-3">
        {cards.map(({ standard, entry }) => (
          <div
            key={standard}
            className="rounded border border-slate-300 p-2 text-[10px] leading-snug"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-1">
              <span className="font-bold">ધોરણ {standard}</span>
              <span className="font-semibold">{subjectGu(entry.subject)}</span>
            </div>
            <p className="mt-1 font-bold">{entry.subTopic}</p>
            <p className="text-slate-600">
              એકમ {entry.unitNumber}: {entry.unitName}
            </p>
            <p className="mt-1">
              <span className="font-semibold">શિક્ષણ બિંદુઓ: </span>
              {entry.teachingPoints || "—"}
            </p>
            <p className="mt-1">
              <span className="font-semibold">પ્રવૃત્તિ/TLM: </span>
              {entry.activityAndTlm || "—"}
            </p>
            <p className="mt-1">
              <span className="font-semibold">LO ({entry.loCode}): </span>
              {entry.learningOutcome || "—"}
            </p>
            <p className="mt-1">
              <span className="font-semibold">મૂલ્યાંકન: </span>
              {entry.evaluation || "—"}
            </p>
            <p className="mt-1 text-slate-500">
              તારીખ: {resolveTaughtDate(entry, taughtDates) || "—"}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-4">
        <h3 className="text-sm font-bold">પ્રગતિ સારાંશ</h3>
        <table className="mt-1 w-full border-collapse text-[10px]">
          <thead>
            <tr className="bg-slate-100 text-slate-700">
              <th className="border border-slate-300 px-2 py-1 text-left">ધોરણ</th>
              <th className="border border-slate-300 px-2 py-1 text-left">વિષય</th>
              <th className="border border-slate-300 px-2 py-1 text-left">કુલ</th>
              <th className="border border-slate-300 px-2 py-1 text-left">પૂર્ણ</th>
              <th className="border border-slate-300 px-2 py-1 text-left">બાકી</th>
              <th className="border border-slate-300 px-2 py-1 text-left">%</th>
            </tr>
          </thead>
          <tbody>
            {summary.map((row) => (
              <tr key={`${row.standard}-${row.subject}`}>
                <td className="border border-slate-300 px-2 py-1">{row.standard}</td>
                <td className="border border-slate-300 px-2 py-1">{subjectGu(row.subject)}</td>
                <td className="border border-slate-300 px-2 py-1">{row.total}</td>
                <td className="border border-slate-300 px-2 py-1">{row.taught}</td>
                <td className="border border-slate-300 px-2 py-1">{row.pending}</td>
                <td className="border border-slate-300 px-2 py-1">{row.pct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-10 text-center text-xs font-semibold">
        <div className="border-t border-slate-500 pt-2">વિષય શિક્ષકની સહી</div>
        <div className="border-t border-slate-500 pt-2">આચાર્યશ્રીની સહી</div>
      </div>

      <p className="mt-3 border-t border-slate-200 pt-2 text-center text-[10px] text-slate-500">
        Created by ANU Education • Shailendrasinh Rathod
      </p>
    </div>
  );
}
