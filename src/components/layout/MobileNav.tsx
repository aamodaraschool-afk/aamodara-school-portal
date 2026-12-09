"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  House as Home,
  CalendarDays,
  GraduationCap,
  ClipboardCheck,
  Award,
  BookOpenCheck,
  Users,
  LayoutGrid,
  Menu,
  X,
  ChevronRight,
} from "lucide-react";

interface ModuleItem {
  href: string;
  icon: LucideIcon;
  labelGu: string;
  labelEn: string;
}

const MODULES: ReadonlyArray<ModuleItem> = [
  {
    href: "/",
    icon: Home,
    labelGu: "હોમ / ડેશબોર્ડ",
    labelEn: "Home / Dashboard",
  },
  {
    href: "/dainik-aayojan",
    icon: CalendarDays,
    labelGu: "દૈનિક આયોજન",
    labelEn: "Dainik Aayojan",
  },
  {
    href: "/students",
    icon: GraduationCap,
    labelGu: "જનરલ રજીસ્ટર",
    labelEn: "Students & GR",
  },
  {
    href: "/attendance",
    icon: ClipboardCheck,
    labelGu: "દૈનિક હાજરી",
    labelEn: "Daily Attendance",
  },
  {
    href: "/results",
    icon: Award,
    labelGu: "પરિણામ પત્રક-C",
    labelEn: "Sem 1 Results",
  },
  {
    href: "/exams",
    icon: BookOpenCheck,
    labelGu: "એકમ કસોટી",
    labelEn: "Exams & Kasoti",
  },
  {
    href: "/teachers",
    icon: Users,
    labelGu: "શિક્ષક સ્ટાફ",
    labelEn: "Faculty & Staff",
  },
];

const MORE_HREFS = ["/attendance", "/exams", "/teachers", "/reports"] as const;

const TABS: ReadonlyArray<{ href: string; label: string; icon: LucideIcon }> = [
  { href: "/", label: "Home", icon: Home },
  { href: "/dainik-aayojan", label: "Aayojan", icon: CalendarDays },
  { href: "/students", label: "Students", icon: Users },
  { href: "/results", label: "Results", icon: Award },
];

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function MobileNav() {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawerOpen]);

  const moreActive =
    drawerOpen || MORE_HREFS.some((href) => isRouteActive(pathname, href));

  return (
    <>
      <header className="sticky top-0 z-40 flex items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-3 py-2 backdrop-blur md:hidden print:hidden">
        <div className="flex min-w-0 items-center gap-2">
          <Link
            href="/"
            aria-current={pathname === "/" ? "page" : undefined}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-sm font-bold transition-colors ${
              pathname === "/"
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-700 active:bg-slate-200"
            }`}
          >
            <Home size={18} />
            <span>Home</span>
          </Link>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[13px] font-extrabold text-slate-900">
              શ્રી આમોદરા પ્રાથમિક શાળા
            </p>
            <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              Aamodara School
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-label="Open app menu"
          aria-expanded={drawerOpen}
          aria-controls="mobile-app-drawer"
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-3 text-sm font-bold text-white shadow-sm transition-colors active:bg-slate-800"
        >
          <Menu size={18} />
          <span>Menu</span>
        </button>
      </header>

      <div
        className={`fixed inset-0 z-50 md:hidden print:hidden ${
          drawerOpen ? "" : "pointer-events-none"
        }`}
        aria-hidden={!drawerOpen}
      >
        <div
          onClick={() => setDrawerOpen(false)}
          className={`absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 ${
            drawerOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        <div
          id="mobile-app-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Aamodara School app menu"
          inert={!drawerOpen}
          className={`absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
            drawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 px-4 py-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-slate-900">
                શ્રી આમોદરા પ્રાથમિક શાળા
              </p>
              <p className="truncate text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                Aamodara School • Menu
              </p>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close app menu"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 transition-colors active:bg-slate-200"
            >
              <X size={20} />
            </button>
          </div>

          <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
            {MODULES.map(({ href, icon: Icon, labelGu, labelEn }) => {
              const active = isRouteActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setDrawerOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-[56px] items-center gap-3 rounded-2xl border px-3 transition-colors ${
                    active
                      ? "border-blue-200 bg-blue-50 text-blue-700"
                      : "border-transparent text-slate-700 hover:bg-slate-50 active:bg-slate-100"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      active ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    <Icon size={19} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">{labelGu}</span>
                    <span
                      className={`block truncate text-[11px] font-medium ${
                        active ? "text-blue-600/80" : "text-slate-400"
                      }`}
                    >
                      {labelEn}
                    </span>
                  </span>
                  <ChevronRight
                    size={16}
                    className={active ? "text-blue-500" : "text-slate-300"}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-slate-200 px-4 py-4 text-center">
            <p className="text-[11px] font-semibold text-slate-500">
              Created by <span className="font-bold text-slate-700">ANU Education</span> •
              Shailendrasinh Rathod
            </p>
            <p className="mt-1 text-[10px] text-slate-400">Academic Year 2026-27</p>
          </div>
        </div>
      </div>

      <nav
        aria-label="Mobile primary"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 pb-safe shadow-[0_-2px_10px_rgba(0,0,0,0.04)] backdrop-blur md:hidden print:hidden"
      >
        <div className="flex items-stretch">
          {TABS.map(({ href, label, icon: Icon }) => {
            const active = isRouteActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-[60px] flex-1 flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? "bg-blue-50/80 text-blue-700"
                    : "text-slate-500 active:bg-slate-100"
                }`}
              >
                <Icon size={21} strokeWidth={active ? 2.4 : 2} />
                <span>{label}</span>
              </Link>
            );
          })}

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open more modules"
            aria-expanded={drawerOpen}
            aria-controls="mobile-app-drawer"
            className={`flex min-h-[60px] flex-1 flex-col items-center justify-center gap-1 px-1 text-[11px] font-semibold transition-colors ${
              moreActive
                ? "bg-blue-50/80 text-blue-700"
                : "text-slate-500 active:bg-slate-100"
            }`}
          >
            <LayoutGrid size={21} strokeWidth={moreActive ? 2.4 : 2} />
            <span>More</span>
          </button>
        </div>
      </nav>
    </>
  );
}
