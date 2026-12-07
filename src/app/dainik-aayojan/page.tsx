"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Clock,
  Filter,
  Printer,
  Search,
  X,
} from "lucide-react";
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

const ALL_ENTRIES: DainikAayojanEntry[] = [
  ...(std6Maths as DainikAayojanEntry[]),
  ...(std6Science as DainikAayojanEntry[]),
  ...(std7Maths as DainikAayojanEntry[]),
  ...(std7Science as DainikAayojanEntry[]),
  ...(std8Maths as DainikAayojanEntry[]),
  ...(std8Science as DainikAayojanEntry[]),
];

const STANDARDS = [6, 7, 8] as const;
const SUBJECTS = ["Mathematics", "Science"] as const;
const STORAGE_KEY = "dainik-aayojan-taught-dates-v1";

type SubjectFilter = "All" | (typeof SUBJECTS)[number];

function subjectLabel(s: SubjectFilter) {
  if (s === "Mathematics") return "ગણિત (Maths)";
  if (s === "Science") return "વિજ્ઞાન (Science)";
  return "બધા વિષય (All)";
}

export default function DainikAayojanPage() {
  const [standard, setStandard] = useState<number>(6);
  const [subject, setSubject] = useState<SubjectFilter>("All");
  const [semester, setSemester] = useState<number | "All">("All");
  const [unit, setUnit] = useState<number | "All">("All");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Taught" | "Pending">("All");
  const [taughtDates, setTaughtDates] = useState<Record<string, string>>(() => {
    if (typeof window === "undefined") return {};
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });
  const [selected, setSelected] = useState<DainikAayojanEntry | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(taughtDates));
    } catch {
      // ignore storage errors
    }
  }, [taughtDates]);

  const mergedEntries = useMemo(() => {
    return ALL_ENTRIES.map((e) => ({
      ...e,
      dateTaught: taughtDates[e.id] ?? e.dateTaught ?? "",
    }));
  }, [taughtDates]);

  const baseForFilters = useMemo(() => {
    return mergedEntries.filter((e) => {
      if (e.standard !== standard) return false;
      if (subject !== "All" && e.subject !== subject) return false;
      if (semester !== "All" && e.semester !== semester) return false;
      return true;
    });
  }, [mergedEntries, standard, subject, semester]);

  const unitOptions = useMemo(() => {
    const map = new Map<number, string>();
    for (const e of baseForFilters) {
      if (!map.has(e.unitNumber)) map.set(e.unitNumber, e.unitName);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [baseForFilters]);

  const effectiveUnit = unit !== "All" && !unitOptions.some(([n]) => n === unit) ? "All" : unit;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return baseForFilters.filter((e) => {
      if (effectiveUnit !== "All" && e.unitNumber !== effectiveUnit) return false;
      if (statusFilter === "Taught" && !e.dateTaught) return false;
      if (statusFilter === "Pending" && e.dateTaught) return false;
      if (!q) return true;
      const hay = [
        e.unitName,
        e.subTopic,
        e.loCode,
        e.learningOutcome,
        e.teachingPoints,
        e.activityAndTlm,
        e.evaluation,
        e.periodNo,
        String(e.unitNumber),
      ]
        .join(" ")
        .toLowerCase();
      return hay.includes(q);
    });
  }, [baseForFilters, effectiveUnit, statusFilter, search]);

  const stats = useMemo(() => {
    const total = baseForFilters.length;
    const taught = baseForFilters.filter((e) => e.dateTaught).length;
    const pending = total - taught;
    const pct = total ? Math.round((taught / total) * 100) : 0;
    return { total, taught, pending, pct };
  }, [baseForFilters]);

  const markTaught = (id: string, date: string) => {
    setTaughtDates((prev) => {
      const next = { ...prev };
      if (date) next[id] = date;
      else delete next[id];
      return next;
    });
  };

  const markAllVisibleTaught = () => {
    const today = new Date().toISOString().slice(0, 10);
    setTaughtDates((prev) => {
      const next = { ...prev };
      for (const e of filtered) {
        if (!next[e.id]) next[e.id] = today;
      }
      return next;
    });
  };

  const clearFilters = () => {
    setSubject("All");
    setSemester("All");
    setUnit("All");
    setSearch("");
    setStatusFilter("All");
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 print:border-0 print:shadow-none print:p-0">
        <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-emerald-700 uppercase">
              શ્રી આમોદરા પ્રાથમિક શાળા, તા. ધનસુરા, જિ. અરવલ્લી
            </p>
            <h2 className="text-2xl font-bold text-slate-800 mt-1 flex items-center gap-2">
              <CalendarDays className="text-emerald-600" size={26} />
              દૈનિક તાસવાર આયોજન
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Daily Lesson Plan Portal (Std 6–8 · Maths & Science)
            </p>
          </div>
          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              onClick={markAllVisibleTaught}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
            >
              <CheckCircle2 size={16} />
              Mark visible taught
            </button>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 transition-colors"
            >
              <Printer size={16} />
              Print
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-5">
          <StatCard icon={BookOpen} label="Total Periods" value={stats.total} color="bg-blue-500" />
          <StatCard icon={CheckCircle2} label="Taught" value={stats.taught} color="bg-emerald-500" />
          <StatCard icon={Clock} label="Pending" value={stats.pending} color="bg-amber-500" />
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-slate-500">Progress</span>
              <span className="text-sm font-bold text-slate-700">{stats.pct}%</span>
            </div>
            <div className="w-full bg-slate-200 rounded-full h-2.5">
              <div
                className="bg-emerald-500 h-2.5 rounded-full transition-all"
                style={{ width: `${stats.pct}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-400 mt-2">Based on selected std/subject/semester</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 print:hidden">
        <div className="flex items-center gap-2 mb-3 text-slate-700 font-semibold">
          <Filter size={16} />
          <span>Filters</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          <label className="block">
            <span className="text-xs font-medium text-slate-600 mb-1 block">ધોરણ (Standard)</span>
            <div className="relative">
              <select
                value={standard}
                onChange={(e) => setStandard(Number(e.target.value))}
                className="w-full appearance-none px-3 py-2 pr-8 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200"
              >
                {STANDARDS.map((s) => (
                  <option key={s} value={s}>
                    ધોરણ {s}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-slate-600 mb-1 block">વિષય (Subject)</span>
            <div className="relative">
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value as SubjectFilter)}
                className="w-full appearance-none px-3 py-2 pr-8 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200"
              >
                <option value="All">બધા (All)</option>
                {SUBJECTS.map((s) => (
                  <option key={s} value={s}>
                    {subjectLabel(s)}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-slate-600 mb-1 block">સત્ર (Semester)</span>
            <div className="relative">
              <select
                value={semester}
                onChange={(e) => setSemester(e.target.value === "All" ? "All" : Number(e.target.value))}
                className="w-full appearance-none px-3 py-2 pr-8 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200"
              >
                <option value="All">બધા (All)</option>
                <option value={1}>સત્ર 1</option>
                <option value={2}>સત્ર 2</option>
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-slate-600 mb-1 block">એકમ (Unit)</span>
            <div className="relative">
              <select
                value={effectiveUnit}
                onChange={(e) => setUnit(e.target.value === "All" ? "All" : Number(e.target.value))}
                className="w-full appearance-none px-3 py-2 pr-8 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200"
              >
                <option value="All">બધા એકમ (All)</option>
                {unitOptions.map(([n, name]) => (
                  <option key={n} value={n}>
                    {n}. {name.length > 28 ? name.slice(0, 28) + "…" : name}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-slate-600 mb-1 block">સ્થિતિ (Status)</span>
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as "All" | "Taught" | "Pending")}
                className="w-full appearance-none px-3 py-2 pr-8 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-emerald-200"
              >
                <option value="All">બધા (All)</option>
                <option value="Pending">બાકી (Pending)</option>
                <option value="Taught">પૂર્ણ (Taught)</option>
              </select>
              <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            </div>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-slate-600 mb-1 block">શોધ (Search)</span>
            <div className="relative">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Topic, LO, unit..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </div>
          </label>
        </div>
        <div className="mt-3 flex items-center justify-between gap-3 flex-wrap">
          <p className="text-xs text-slate-500">
            Showing <span className="font-semibold text-slate-700">{filtered.length}</span> of{" "}
            <span className="font-semibold text-slate-700">{baseForFilters.length}</span> periods
          </p>
          <button onClick={clearFilters} className="text-xs font-medium text-emerald-700 hover:text-emerald-800 underline underline-offset-2">
            Clear filters
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h3 className="font-semibold text-slate-800">
              ધોરણ {standard} · {subjectLabel(subject)}
              {semester !== "All" ? ` · સત્ર ${semester}` : ""}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Tap a row/card to view full planning details</p>
          </div>
          <div className="text-xs text-slate-500 print:hidden">
            Date taught is saved on this device
          </div>
        </div>

        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50 text-left text-slate-600 border-b border-slate-200">
                <th className="px-4 py-3 font-medium w-20">Period</th>
                <th className="px-4 py-3 font-medium w-24">Unit</th>
                <th className="px-4 py-3 font-medium">Sub-topic / શિક્ષણ બિંદુ</th>
                <th className="px-4 py-3 font-medium w-24">LO</th>
                <th className="px-4 py-3 font-medium w-44">Date Taught</th>
                <th className="px-4 py-3 font-medium w-24">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((e) => {
                const taught = Boolean(e.dateTaught);
                return (
                  <tr
                    key={e.id}
                    className="border-t border-slate-100 hover:bg-emerald-50/40 cursor-pointer align-top"
                    onClick={() => setSelected(e)}
                  >
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center justify-center min-w-8 px-2 py-1 rounded-md bg-slate-100 text-slate-700 font-semibold text-xs">
                        {e.periodNo}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <div className="font-medium">Unit {e.unitNumber}</div>
                      <div className="text-[11px] text-slate-500 line-clamp-2" title={e.unitName}>{e.unitName}</div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-slate-800 line-clamp-2">{e.subTopic}</div>
                      <div className="text-xs text-slate-500 mt-1 line-clamp-2">{e.teachingPoints}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex px-2 py-1 rounded bg-blue-50 text-blue-700 text-xs font-semibold">
                        {e.loCode}
                      </span>
                    </td>
                    <td className="px-4 py-3" onClick={(ev) => ev.stopPropagation()}>
                      <input
                        type="date"
                        value={e.dateTaught}
                        onChange={(ev) => markTaught(e.id, ev.target.value)}
                        className="w-full px-2 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-200 bg-white"
                        aria-label={`Date taught for period ${e.periodNo}`}
                      />
                    </td>
                    <td className="px-4 py-3">
                      {taught ? (
                        <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full text-xs font-medium">
                          <CheckCircle2 size={13} /> પૂર્ણ
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 px-2 py-1 rounded-full text-xs font-medium">
                          <Clock size={13} /> બાકી
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-slate-500">
                    No lesson plan entries match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="md:hidden divide-y divide-slate-100">
          {filtered.map((e) => {
            const taught = Boolean(e.dateTaught);
            return (
              <div key={e.id} className="p-4 hover:bg-slate-50" onClick={() => setSelected(e)}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center justify-center min-w-8 px-2 py-1 rounded-md bg-slate-900 text-white font-semibold text-xs">
                      P-{e.periodNo}
                    </span>
                    <span className="text-xs font-medium text-slate-500">Unit {e.unitNumber}</span>
                    <span className="inline-flex px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-[11px] font-semibold">
                      {e.loCode}
                    </span>
                  </div>
                  {taught ? (
                    <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full text-[11px] font-medium shrink-0">
                      <CheckCircle2 size={12} /> પૂર્ણ
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-amber-700 bg-amber-50 px-2 py-1 rounded-full text-[11px] font-medium shrink-0">
                      <Clock size={12} /> બાકી
                    </span>
                  )}
                </div>
                <p className="mt-2 text-sm font-semibold text-slate-800 leading-snug">{e.subTopic}</p>
                <p className="mt-1 text-xs text-slate-500 line-clamp-2">{e.teachingPoints}</p>
                <div className="mt-3 flex items-center gap-2" onClick={(ev) => ev.stopPropagation()}>
                  <label className="text-[11px] text-slate-500 shrink-0">Date taught:</label>
                  <input
                    type="date"
                    value={e.dateTaught}
                    onChange={(ev) => markTaught(e.id, ev.target.value)}
                    className="flex-1 min-w-0 px-2 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-emerald-200 bg-white"
                  />
                </div>
              </div>
            );
          })}
          {filtered.length === 0 && (
            <div className="px-4 py-10 text-center text-slate-500 text-sm">
              No lesson plan entries match the current filters.
            </div>
          )}
        </div>
      </div>

      {selected && (
        <DetailModal
          entry={selected}
          onClose={() => setSelected(null)}
          onDateChange={(date) => {
            markTaught(selected.id, date);
            setSelected({ ...selected, dateTaught: date });
          }}
        />
      )}

      <div className="hidden print:block text-xs text-slate-500 pt-4 border-t border-slate-200">
        શ્રી આમોદરા પ્રાથમિક શાળા, તા. ધનસુરા, જિ. અરવલ્લી · દૈનિક તાસવાર આયોજન · ધોરણ {standard} · {subjectLabel(subject)}
        {semester !== "All" ? ` · સત્ર ${semester}` : ""} · Printed on {new Date().toLocaleDateString("en-IN")}
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: typeof BookOpen;
  label: string;
  value: number;
  color: string;
}) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 flex items-center gap-3">
      <div className={`${color} text-white p-2.5 rounded-lg shrink-0`}>
        <Icon size={18} />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-500 leading-tight">{label}</p>
        <p className="text-xl font-bold text-slate-800">{value}</p>
      </div>
    </div>
  );
}

function DetailModal({
  entry,
  onClose,
  onDateChange,
}: {
  entry: DainikAayojanEntry;
  onClose: () => void;
  onDateChange: (date: string) => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 print:hidden" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-slate-900/40" onClick={onClose} />
      <div className="relative w-full sm:max-w-3xl bg-white rounded-t-2xl sm:rounded-2xl shadow-xl max-h-[92vh] overflow-hidden flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-4 bg-slate-50">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="inline-flex px-2 py-0.5 rounded bg-slate-900 text-white text-xs font-semibold">
                ધોરણ {entry.standard}
              </span>
              <span className="inline-flex px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-semibold">
                {entry.subject === "Mathematics" ? "ગણિત" : "વિજ્ઞાન"}
              </span>
              <span className="inline-flex px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-xs font-semibold">
                સત્ર {entry.semester}
              </span>
              <span className="inline-flex px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-xs font-semibold">
                Period {entry.periodNo}
              </span>
            </div>
            <h3 className="text-lg font-bold text-slate-800 leading-snug">
              Unit {entry.unitNumber}: {entry.unitName}
            </h3>
            <p className="text-sm text-slate-600 mt-1">{entry.subTopic}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-200 text-slate-500 hover:text-slate-700 transition-colors shrink-0"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <InfoBlock label="LO Code / લર્નિંગ આઉટકમ કોડ" value={entry.loCode} highlight />
            <label className="block">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Date Taught / ભણાવ્યાની તારીખ</span>
              <input
                type="date"
                value={entry.dateTaught}
                onChange={(e) => onDateChange(e.target.value)}
                className="mt-1.5 w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-200"
              />
            </label>
          </div>

          <InfoBlock label="Learning Outcome / લર્નિંગ આઉટકમ" value={entry.learningOutcome} />
          <InfoBlock label="Teaching Points / શિક્ષણ બિંદુઓ" value={entry.teachingPoints} />
          <InfoBlock label="Activity & TLM / પ્રવૃત્તિ અને TLM" value={entry.activityAndTlm} />
          <InfoBlock label="Evaluation / મૂલ્યાંકન" value={entry.evaluation} />

          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-500 flex items-center gap-2">
            <span className="font-medium text-slate-600">Entry ID:</span>
            <code className="break-all">{entry.id}</code>
          </div>
        </div>

        <div className="px-5 py-3 border-t border-slate-200 bg-white flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-slate-900 text-white hover:bg-slate-800 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function InfoBlock({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{label}</p>
      <p className={`mt-1.5 text-sm leading-relaxed whitespace-pre-wrap ${highlight ? "inline-flex px-2 py-1 rounded bg-blue-50 text-blue-800 font-semibold" : "text-slate-700"}`}>
        {value || "—"}
      </p>
    </div>
  );
}
