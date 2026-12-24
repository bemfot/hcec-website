// app/components/HomeEvents.tsx
"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Calendar, ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import programs from "../Upcoming-Programs/programs.json";
import type { Event as ProgramEvent } from "../Upcoming-Programs/types";

const DEFAULT_BG = "/assets/GO-piz.jpg";

function parseMonthAndDays(text: string) {
  const months = [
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

  const monthMatch = months.find((m) =>
    new RegExp(`\\b${m}\\b`, "i").test(text)
  );
  const dayMatches = Array.from(
    text.matchAll(/(\d{1,2})(?:st|nd|rd|th)?/g)
  ).map((m) => parseInt(m[1], 10));

  return { month: monthMatch ?? null, days: dayMatches };
}

function occursInMonthAndNotPast(item: ProgramEvent, now = new Date()) {
  const text = (item.startDate || "").toLowerCase();
  if (!text) return false;

  const months = [
    "january",
    "february",
    "march",
    "april",
    "may",
    "june",
    "july",
    "august",
    "september",
    "october",
    "november",
    "december",
  ];

  const currentMonthName = months[now.getMonth()];

  if (
    /\bevery\b|\bweekly\b|\bfirst\b|\bsecond\b|\bmonthly\b/i.test(
      item.startDate || ""
    )
  ) {
    return true;
  }

  if (new RegExp(`\\b${currentMonthName}\\b`, "i").test(item.startDate || "")) {
    const { days } = parseMonthAndDays(item.startDate || "");
    if (days.length === 0) return true;

    const dayNumbers = days.sort((a, b) => a - b);
    const endDay =
      dayNumbers.length > 1 ? dayNumbers[dayNumbers.length - 1] : dayNumbers[0];
    const endDate = new Date(now.getFullYear(), now.getMonth(), endDay);
    return (
      endDate >= new Date(now.getFullYear(), now.getMonth(), now.getDate())
    );
  }

  return false;
}

export default function HomeEvents() {
  const national: ProgramEvent[] = (programs as any).nationalPrograms || [];

  const slides = useMemo(() => {
    const now = new Date();
    const upcomingThisMonth = national.filter((p) =>
      occursInMonthAndNotPast(p, now)
    );
    const chosen =
      upcomingThisMonth.length > 0 ? upcomingThisMonth : national.slice(0, 3);
    return chosen
      .slice(0, 3)
      .map((p) => ({ ...(p as any), image: (p as any).image || DEFAULT_BG }));
  }, [national]);

  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [slides.length]);

  if (slides.length === 0) return null;

  return (
    <section className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-sm font-bold tracking-widest text-[#9f0712] uppercase block mb-2">
              Church Calendar
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight">
              Featured Programs
            </h2>
          </div>

          <Link
            href="/Upcoming-Programs"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#9f0712] hover:text-red-800 transition-colors group"
          >
            View All Programs
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="relative">
          <div className="overflow-hidden rounded-3xl bg-gray-950 shadow-xl border border-gray-100">
            <div className="relative h-80 sm:h-96 md:h-[440px]">
              <AnimatePresence initial={false} mode="wait">
                {slides.map((slide, i) =>
                  i === index ? (
                    <motion.div
                      key={slide.id}
                      initial={{ opacity: 0, x: 40 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -40 }}
                      transition={{ duration: 0.5 }}
                      className="absolute inset-0"
                    >
                      <Link
                        href="/Upcoming-Programs"
                        className="block w-full h-full group"
                      >
                        <div className="relative w-full h-full">
                          <Image
                            src={slide.image}
                            alt={slide.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15" />

                          <div className="absolute left-6 right-6 sm:left-10 sm:right-10 bottom-8 text-left text-white max-w-2xl">
                            <div className="inline-flex items-center gap-2 bg-[#9f0712]/90 backdrop-blur-sm px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider mb-3">
                              <Calendar className="w-3.5 h-3.5" />
                              {slide.endDate
                                ? `${slide.startDate} – ${slide.endDate}`
                                : slide.startDate}
                            </div>
                            <h3 className="text-2xl sm:text-3xl md:text-4xl font-extrabold leading-tight mb-2">
                              {slide.title}
                            </h3>
                            {slide.location && (
                              <p className="flex items-center gap-2 text-sm sm:text-base text-gray-200">
                                <MapPin className="w-4 h-4 text-red-400 shrink-0" />
                                <span>{slide.location}</span>
                              </p>
                            )}
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  ) : null
                )}
              </AnimatePresence>
            </div>
          </div>

          {slides.length > 1 && (
            <>
              <button
                aria-label="Previous program"
                onClick={() =>
                  setIndex((i) => (i - 1 + slides.length) % slides.length)
                }
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-gray-900 shadow-lg flex items-center justify-center transition-all hover:scale-105"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                aria-label="Next program"
                onClick={() => setIndex((i) => (i + 1) % slides.length)}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-gray-900 shadow-lg flex items-center justify-center transition-all hover:scale-105"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <div className="flex justify-center gap-2 mt-5">
                {slides.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setIndex(i)}
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      i === index
                        ? "w-8 bg-[#9f0712]"
                        : "w-2.5 bg-gray-300 hover:bg-gray-400"
                    }`}
                    aria-label={`Go to slide ${i + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
