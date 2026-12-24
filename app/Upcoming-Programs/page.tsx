"use client";

import { motion } from "framer-motion";
import {
  Calendar,
  Check,
  Clock,
  Copy,
  MapPin,
  Search,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import programs from "./programs.json";
import type { Event } from "./types";

const WeeklyPrograms: Event[] = programs.weeklyPrograms;
const NationalPrograms: Event[] = programs.nationalPrograms;

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function getMonthKey(dateStr: string) {
  if (!dateStr || dateStr.trim() === "") return "Unscheduled";

  const recurringMatch =
    /\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|Mon|Tues|Tue|Wed|Thu|Fri|Sat|Sun)\b/i;
  if (recurringMatch.test(dateStr)) return "Recurring";

  const m = MONTHS.find((mo) => new RegExp(`\\b${mo}\\b`, "i").test(dateStr));
  return m ?? "Unscheduled";
}

function groupByMonth(items: Event[]) {
  const map = new Map<string, Event[]>();
  for (const it of items) {
    const key = getMonthKey(it.startDate || it.time || "");
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(it);
  }

  const order: string[] = ["Recurring", ...MONTHS, "Unscheduled"];
  const orderedMap = new Map<string, Event[]>();
  for (const k of order) {
    if (map.has(k)) orderedMap.set(k, map.get(k)!);
  }

  return orderedMap;
}

type CategoryTab = "all" | "weekly" | "national";

export default function UpcomingProgramsPage() {
  const [activeTab, setActiveTab] = useState<CategoryTab>("all");
  const [selectedMonth, setSelectedMonth] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProgram, setSelectedProgram] = useState<{
    event: Event;
    category: "Weekly Program" | "National Program";
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!selectedProgram) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedProgram(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedProgram]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesSearch = (ev: Event) => {
    if (!normalizedQuery) return true;
    return [ev.title, ev.startDate, ev.endDate, ev.time, ev.location]
      .filter(Boolean)
      .some((val) => val!.toLowerCase().includes(normalizedQuery));
  };

  const filteredWeekly = useMemo(
    () => WeeklyPrograms.filter(matchesSearch),
    [normalizedQuery]
  );

  const allNationalGrouped = useMemo(() => groupByMonth(NationalPrograms), []);
  const availableMonths = useMemo(
    () => ["All", ...Array.from(allNationalGrouped.keys())],
    [allNationalGrouped]
  );

  const filteredNationalByMonth = useMemo(() => {
    const filtered = NationalPrograms.filter(matchesSearch);
    const grouped = groupByMonth(filtered);
    if (selectedMonth === "All") return grouped;
    const single = new Map<string, Event[]>();
    if (grouped.has(selectedMonth)) {
      single.set(selectedMonth, grouped.get(selectedMonth)!);
    }
    return single;
  }, [normalizedQuery, selectedMonth]);

  const showWeekly = activeTab === "all" || activeTab === "weekly";
  const showNational = activeTab === "all" || activeTab === "national";

  const hasAnyResults =
    (showWeekly && filteredWeekly.length > 0) ||
    (showNational && filteredNationalByMonth.size > 0);

  const handleCopyDetails = async (event: Event) => {
    const dateLine = event.endDate
      ? `${event.startDate} – ${event.endDate}`
      : event.startDate;
    const details = [
      event.title,
      dateLine ? `Date: ${dateLine}` : "",
      event.time?.trim() ? `Time: ${event.time.trim()}` : "",
      event.location ? `Location: ${event.location}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(details);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="bg-[#f8fafc] min-h-screen mt-[5rem] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50 text-[#9f0712] text-xs font-bold uppercase tracking-widest mb-4 border border-red-100">
            <Calendar className="w-3.5 h-3.5" />
            Church Calendar
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-4">
            Upcoming Programs
          </h1>
          <p className="text-lg text-gray-600">
            Join us for weekly services and national gatherings across our
            assemblies.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="bg-white rounded-3xl p-4 sm:p-6 shadow-xs border border-gray-100 mb-10 space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search programs, dates, or venues..."
                className="w-full pl-11 pr-10 py-2.5 rounded-full bg-gray-50 border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:border-[#9f0712] focus:ring-2 focus:ring-red-100 transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Category Tabs */}
            <div className="inline-flex bg-gray-100 p-1 rounded-full self-start md:self-auto">
              {(
                [
                  { id: "all", label: "All Programs" },
                  { id: "weekly", label: "Weekly" },
                  { id: "national", label: "National" },
                ] as { id: CategoryTab; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                    activeTab === tab.id
                      ? "bg-[#9f0712] text-white shadow-xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Month Filter Pills */}
          {showNational && availableMonths.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-2 border-t border-gray-100">
              {availableMonths.map((month) => (
                <button
                  key={month}
                  type="button"
                  onClick={() => setSelectedMonth(month)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                    selectedMonth === month
                      ? "bg-gray-900 text-white"
                      : "bg-gray-50 text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                  }`}
                >
                  {month}
                </button>
              ))}
            </div>
          )}
        </div>

        {!hasAnyResults && (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-xs">
            <p className="text-gray-600 font-medium mb-4">
              No programs matched your current search or filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedMonth("All");
                setActiveTab("all");
              }}
              className="px-5 py-2 rounded-full bg-[#9f0712] text-white text-sm font-semibold hover:bg-red-800 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Weekly Programs */}
        {showWeekly && filteredWeekly.length > 0 && (
          <section className="mb-16">
            <div className="mb-6">
              <span className="text-xs font-bold uppercase tracking-widest text-[#9f0712]">
                Every Week
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">
                Weekly Services
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {filteredWeekly.map((ev, idx) => (
                <motion.div
                  key={ev.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.05 }}
                  onClick={() =>
                    setSelectedProgram({
                      event: ev,
                      category: "Weekly Program",
                    })
                  }
                  className="group cursor-pointer bg-white rounded-2xl p-6 border border-gray-100 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#9f0712] to-rose-500" />
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full bg-red-50 text-[#9f0712] text-xs font-bold mb-4">
                      Weekly Service
                    </span>
                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-[#9f0712] transition-colors mb-3">
                      {ev.title}
                    </h3>
                    {ev.time?.trim() && (
                      <p className="flex items-center gap-2 text-sm text-gray-600 mb-2">
                        <Clock className="w-4 h-4 text-[#9f0712] shrink-0" />
                        <span>{ev.time.trim()}</span>
                      </p>
                    )}
                    {ev.location && (
                      <p className="flex items-start gap-2 text-sm text-gray-600">
                        <MapPin className="w-4 h-4 text-[#9f0712] shrink-0 mt-0.5" />
                        <span>{ev.location}</span>
                      </p>
                    )}
                  </div>

                  <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end">
                    <span className="text-sm font-semibold text-[#9f0712] group-hover:translate-x-0.5 transition-transform">
                      View Details →
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* National Programs */}
        {showNational && filteredNationalByMonth.size > 0 && (
          <section>
            <div className="mb-8">
              <span className="text-xs font-bold uppercase tracking-widest text-[#9f0712]">
                Annual Calendar
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 mt-1">
                National Programs
              </h2>
            </div>

            <div className="space-y-10">
              {Array.from(filteredNationalByMonth.entries()).map(
                ([month, items]) => (
                  <div key={month}>
                    <div className="flex items-center gap-3 mb-4">
                      <h3 className="text-lg font-bold text-gray-900">
                        {month}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-200/70 text-gray-700">
                        {items.length}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {items.map((event) => (
                        <motion.div
                          key={event.id}
                          initial={{ opacity: 0, y: 16 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                          onClick={() =>
                            setSelectedProgram({
                              event,
                              category: "National Program",
                            })
                          }
                          className="group cursor-pointer bg-white rounded-2xl p-6 border border-gray-100 shadow-xs hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                        >
                          <div>
                            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9f0712] bg-red-50 px-3 py-1 rounded-full mb-3">
                              <Calendar className="w-3.5 h-3.5" />
                              {event.endDate
                                ? `${event.startDate} – ${event.endDate}`
                                : event.startDate || "Scheduled"}
                            </div>

                            <h4 className="text-lg font-bold text-gray-900 group-hover:text-[#9f0712] transition-colors mb-3 leading-snug">
                              {event.title}
                            </h4>

                            {event.time?.trim() && (
                              <p className="flex items-center gap-2 text-sm text-gray-600 mb-1.5">
                                <Clock className="w-4 h-4 text-gray-400 shrink-0" />
                                <span>{event.time.trim()}</span>
                              </p>
                            )}

                            {event.location && (
                              <p className="flex items-start gap-2 text-sm text-gray-600">
                                <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                                <span>{event.location}</span>
                              </p>
                            )}
                          </div>

                          <div className="mt-5 pt-4 border-t border-gray-100 flex justify-end">
                            <span className="text-sm font-semibold text-[#9f0712] group-hover:translate-x-0.5 transition-transform">
                              View Details →
                            </span>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )
              )}
            </div>
          </section>
        )}
      </div>

      {/* Program Detail Modal */}
      {selectedProgram && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedProgram(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200"
          >
            <button
              type="button"
              onClick={() => setSelectedProgram(null)}
              aria-label="Close program details"
              className="absolute top-5 right-5 p-2 rounded-full bg-gray-100 hover:bg-red-50 text-gray-600 hover:text-[#9f0712] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <span className="inline-block px-3 py-1 rounded-full bg-red-50 text-[#9f0712] text-xs font-bold uppercase tracking-wider mb-4">
              {selectedProgram.category}
            </span>

            <h3 className="text-2xl font-extrabold text-gray-900 mb-5 pr-8 leading-tight">
              {selectedProgram.event.title}
            </h3>

            <div className="space-y-3.5 text-sm text-gray-700 mb-6 bg-gray-50 rounded-2xl p-5 border border-gray-100">
              {selectedProgram.event.startDate && (
                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 text-[#9f0712] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Date
                    </p>
                    <p className="font-semibold text-gray-900">
                      {selectedProgram.event.endDate
                        ? `${selectedProgram.event.startDate} – ${selectedProgram.event.endDate}`
                        : selectedProgram.event.startDate}
                    </p>
                  </div>
                </div>
              )}

              {selectedProgram.event.time?.trim() && (
                <div className="flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#9f0712] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Time
                    </p>
                    <p className="font-semibold text-gray-900">
                      {selectedProgram.event.time.trim()}
                    </p>
                  </div>
                </div>
              )}

              {selectedProgram.event.location && (
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#9f0712] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                      Venue
                    </p>
                    <p className="font-semibold text-gray-900">
                      {selectedProgram.event.location}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {selectedProgram.event.description && (
              <p className="text-sm text-gray-600 leading-relaxed mb-6">
                {selectedProgram.event.description}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => handleCopyDetails(selectedProgram.event)}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-sm font-semibold transition-colors"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-600" />
                    Copied Details
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Details
                  </>
                )}
              </button>

              <Link
                href="/Contact-Us/Our-Locations"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#9f0712] hover:bg-red-800 text-white text-sm font-semibold transition-colors"
              >
                Find an Assembly
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
