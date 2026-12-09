"use client";

import { Search, House as Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export default function Header() {
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");
  const today = new Date();
  const dateStr = today.toLocaleDateString("en-IN", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  if (pathname === "/dainik-aayojan") return null;

  return (
    <header className="hidden items-center justify-between px-6 py-3 bg-white border-b border-slate-200 shadow-sm md:flex print:hidden">
      <div>
        <h1 className="text-lg font-bold text-slate-800">
          શ્રી આમોદરા પ્રાથમિક શાળા
        </h1>
        <p className="text-xs text-slate-500">
          Aamodara Primary School — {dateStr} • Academic Year 2026-27
        </p>
      </div>

      <div className="flex items-center gap-3">
        <Link
          href="/"
          aria-current={pathname === "/" ? "page" : undefined}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
            pathname === "/"
              ? "bg-blue-600 text-white"
              : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          <Home size={16} />
          Home
        </Link>

        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            placeholder="Search students, teachers..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 pr-4 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-300 w-64"
          />
        </div>
      </div>
    </header>
  );
}
