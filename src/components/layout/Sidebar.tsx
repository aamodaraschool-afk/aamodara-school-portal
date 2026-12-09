"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  House as Home,
  ClipboardList,
  GraduationCap,
  Users,
  BookOpen,
  Printer,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  FileBarChart,
} from "lucide-react";

const navItems = [
  { href: "/", label: "Home / Dashboard", icon: Home },
  { href: "/dainik-aayojan", label: "Dainik Aayojan", icon: CalendarDays },
  { href: "/results", label: "Results (Patrak-C)", icon: FileBarChart },
  { href: "/students", label: "Students & GR", icon: GraduationCap },
  { href: "/attendance", label: "Daily Attendance", icon: ClipboardList },
  { href: "/exams", label: "Exams & Kasoti", icon: BookOpen },
  { href: "/teachers", label: "Faculty & Staff", icon: Users },
  { href: "/reports", label: "Reports & Certs", icon: Printer },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`hidden flex-col bg-slate-900 text-white transition-all duration-300 md:flex print:hidden ${
        collapsed ? "w-16" : "w-64"
      } min-h-screen`}
    >
      <div className="flex items-center justify-between px-4 py-4 border-b border-slate-700">
        {!collapsed && (
          <span className="text-sm font-bold tracking-wide">AAMODARA</span>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded hover:bg-slate-700 transition-colors"
          aria-label="Toggle sidebar"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="flex-1 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-2.5 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-white/10 text-white border-l-2 border-white"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              } ${collapsed ? "justify-center px-2" : ""}`}
              title={collapsed ? item.label : undefined}
            >
              <item.icon size={18} />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div className="px-4 py-4 border-t border-slate-700 text-xs text-slate-500">
        {!collapsed && <span>Academic Year 2026-27</span>}
      </div>
    </aside>
  );
}
