"use client";

import api from "@/utils/api";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  ScrollText,
  Share2,
  Sparkles,
  Target,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { formatWithBibleLinks } from "../components/BibleLinkFormatter";

/**
 * Devotional Page (Daily Honey)
 * -----------------------------
 * Backend rules:
 * 1. GET /daily-honey                        -> Today's lesson
 * 2. GET /daily-honey?year=&month=&day=      -> Lesson for a specific date
 * 3. Future lessons are blocked in production, unlocked in development
 */

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type FontSize = "sm" | "base" | "lg";

const FONT_SIZE_CLASS: Record<FontSize, string> = {
  sm: "text-sm leading-relaxed",
  base: "text-base leading-relaxed",
  lg: "text-lg leading-loose",
};

export default function DevotionalPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [lesson, setLesson] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [fontSize, setFontSize] = useState<FontSize>("base");
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | null;
    visible: boolean;
  }>({
    message: "",
    type: null,
    visible: false,
  });
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimer.current) {
        window.clearTimeout(toastTimer.current);
      }
    };
  }, []);

  function showToast(
    message: string,
    type: "success" | "error" = "success",
    timeout = 3500
  ) {
    if (toastTimer.current) {
      window.clearTimeout(toastTimer.current);
    }

    setToast({ message, type, visible: true });

    toastTimer.current = window.setTimeout(() => {
      setToast((t) => ({ ...t, visible: false }));
      toastTimer.current = null;
    }, timeout) as unknown as number;
  }

  const today = new Date();
  const todayMidnight = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
  );

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const isDev = process.env.NODE_ENV === "development";

  function monthName(m: number) {
    return new Date(2024, m, 1).toLocaleString("en-US", { month: "long" });
  }

  function isFutureDateObj(d: Date) {
    if (isDev) return false;
    const candidate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return candidate.getTime() > todayMidnight.getTime();
  }

  function isFuture(day: number) {
    return isFutureDateObj(new Date(year, month, day));
  }

  function formatDateKey(y: number, mIndex: number, d: number) {
    return `${y}-${String(mIndex + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  }

  function parseDateKey(key: string) {
    const [y, m, d] = key.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  /* ================= API CALL ================= */
  async function loadLesson(date?: {
    year: number;
    month: string;
    day: number;
  }) {
    setLoading(true);

    try {
      const response = await api.get("/daily-honey", {
        params: date
          ? {
              year: date.year,
              month: date.month,
              day: date.day,
            }
          : undefined,
      });

      const fetched = response.data?.data;
      if (!fetched) {
        showToast("Lesson not available for this date.", "error");
        return;
      }

      setLesson(fetched);

      if (date) {
        const monthIndex = new Date(`${date.month} 1, ${date.year}`).getMonth();
        setSelectedDate(formatDateKey(date.year, monthIndex, date.day));
      } else {
        setSelectedDate(
          formatDateKey(today.getFullYear(), today.getMonth(), today.getDate())
        );
      }

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error(error);
      showToast("Lesson not available for this date.", "error");
    } finally {
      setLoading(false);
    }
  }

  function handleStepDay(delta: number) {
    if (!selectedDate) return;
    const d = parseDateKey(selectedDate);
    d.setDate(d.getDate() + delta);
    if (delta > 0 && isFutureDateObj(d)) return;

    loadLesson({
      year: d.getFullYear(),
      month: monthName(d.getMonth()),
      day: d.getDate(),
    });
  }

  async function handleShare() {
    if (!lesson) return;
    const messageBody = lesson.message || lesson.body || "";
    const shareText = [
      `Daily Honey — ${lesson.topic}`,
      selectedDate ? `Date: ${parseDateKey(selectedDate).toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}` : "",
      lesson.scriptureInFocus ? `Scripture in Focus: ${lesson.scriptureInFocus}` : "",
      lesson.learnByHeart ? `Learn by Heart: ${lesson.learnByHeart}` : "",
      messageBody,
      lesson.challenge ? `Today's Challenge: ${lesson.challenge}` : "",
      lesson.prayer ? `Prayer: ${lesson.prayer}` : "",
    ]
      .filter(Boolean)
      .join("\n\n");

    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({
          title: `Daily Honey — ${lesson.topic}`,
          text: shareText,
        });
      } else if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        showToast("Devotional copied to clipboard", "success", 2500);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // User dismissed share sheet
    }
  }

  const isViewingCurrentMonth =
    year === today.getFullYear() && month === today.getMonth();

  /* ================= CALENDAR VIEW ================= */
  if (!selectedDate) {
    return (
      <div className="min-h-screen mt-[5rem] bg-[#f8fafc] py-12 px-4 sm:px-6 lg:px-8 relative">
        <div className="max-w-5xl mx-auto">
          {/* Page Header */}
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50 text-[#9f0712] text-xs font-bold uppercase tracking-widest mb-4 border border-red-100">
              <Sparkles className="w-3.5 h-3.5" />
              Daily Devotional
            </span>
            <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-4">
              Daily Honey
            </h1>
            <p className="text-gray-600 text-lg leading-relaxed mb-6">
              Nourish your spirit daily with God&apos;s Word, reflection, and
              prayer.
            </p>
            <button
              onClick={() =>
                loadLesson({
                  year: today.getFullYear(),
                  month: monthName(today.getMonth()),
                  day: today.getDate(),
                })
              }
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#9f0712] hover:bg-red-800 text-white font-semibold shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-60"
            >
              <BookOpen className="w-4 h-4" />
              Read Today&apos;s Devotional
            </button>
          </div>

          {/* Calendar Card */}
          <div className="bg-white rounded-3xl p-5 sm:p-8 md:p-10 shadow-sm border border-gray-100 relative overflow-hidden">
            {/* Month Controls */}
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-red-50 text-[#9f0712]">
                  <CalendarIcon className="w-5 h-5" />
                </div>
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900">
                  {monthName(month)} {year}
                </h2>
              </div>

              <div className="flex items-center gap-2">
                {!isViewingCurrentMonth && (
                  <button
                    onClick={() => setCurrentDate(new Date())}
                    disabled={loading}
                    className="px-3.5 py-2 text-xs font-semibold rounded-full bg-red-50 text-[#9f0712] hover:bg-red-100 transition-colors"
                  >
                    Today
                  </button>
                )}
                <button
                  aria-label="Previous month"
                  onClick={() => setCurrentDate(new Date(year, month - 1, 1))}
                  disabled={loading}
                  className="p-2.5 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-700 transition-colors disabled:opacity-50"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  aria-label="Next month"
                  onClick={() => setCurrentDate(new Date(year, month + 1, 1))}
                  disabled={loading}
                  className="p-2.5 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-700 transition-colors disabled:opacity-50"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Weekday Header Row */}
            <div className="grid grid-cols-7 gap-2 sm:gap-3 mb-3">
              {WEEKDAYS.map((wd) => (
                <div
                  key={wd}
                  className="text-center text-xs font-bold uppercase tracking-wider text-gray-400 py-1"
                >
                  {wd}
                </div>
              ))}
            </div>

            {/* Calendar Days Grid */}
            <div className="grid grid-cols-7 gap-2 sm:gap-3">
              {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                <div key={`empty-${idx}`} className="h-12 sm:h-16" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const future = isFuture(day);
                const isTodayCell =
                  year === today.getFullYear() &&
                  month === today.getMonth() &&
                  day === today.getDate();

                return (
                  <button
                    key={day}
                    disabled={future || loading}
                    onClick={() =>
                      loadLesson({
                        year,
                        month: monthName(month),
                        day,
                      })
                    }
                    className={`relative h-12 sm:h-16 rounded-xl font-bold text-sm sm:text-base transition-all duration-200 flex flex-col items-center justify-center border ${
                      future
                        ? "bg-gray-50 text-gray-300 border-gray-100 cursor-not-allowed"
                        : isTodayCell
                        ? "bg-[#9f0712] text-white border-[#9f0712] shadow-md hover:bg-red-800 hover:-translate-y-0.5 ring-2 ring-red-300 ring-offset-2"
                        : "bg-red-50/70 text-[#9f0712] border-red-100 hover:bg-[#9f0712] hover:text-white hover:border-[#9f0712] hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
                    }`}
                  >
                    <span>{day}</span>
                    {isTodayCell && (
                      <span className="text-[9px] uppercase tracking-wider font-semibold opacity-90 hidden sm:block">
                        Today
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Loading Overlay */}
            {loading && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-white/75 backdrop-blur-[2px]">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 border-4 border-red-200 border-t-[#9f0712] rounded-full animate-spin" />
                  <p className="text-sm font-semibold text-gray-700">
                    Loading devotional...
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Floating Toast */}
        {toast.visible && (
          <div className="fixed right-6 bottom-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-300">
            <div
              className={`px-5 py-3 rounded-xl shadow-lg text-sm font-semibold text-white ${
                toast.type === "success" ? "bg-emerald-600" : "bg-[#9f0712]"
              }`}
            >
              {toast.message}
            </div>
          </div>
        )}
      </div>
    );
  }

  /* ================= LESSON VIEW ================= */
  const selectedDateObj = parseDateKey(selectedDate);
  const formattedSelectedDate = selectedDateObj.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const nextDayDate = new Date(selectedDateObj);
  nextDayDate.setDate(nextDayDate.getDate() + 1);
  const isNextDisabled = loading || isFutureDateObj(nextDayDate);

  const messageText: string = lesson?.message || lesson?.body || "";
  const messageParagraphs = messageText
    .split(/\n+/)
    .map((p: string) => p.trim())
    .filter(Boolean);

  const learnByHeartParagraphs: string[] = lesson?.learnByHeart
    ? String(lesson.learnByHeart)
        .split(/\n+/)
        .map((p: string) => p.trim())
        .filter(Boolean)
    : [];

  return (
    <div className="min-h-screen mt-[5rem] bg-[#f8fafc] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <button
            onClick={() => {
              setSelectedDate(null);
              setLesson(null);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-full text-sm font-semibold hover:bg-gray-50 hover:text-gray-900 transition-colors shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Calendar
          </button>

          <div className="flex items-center gap-2">
            {/* Font size controls */}
            <div className="inline-flex items-center bg-white border border-gray-200 rounded-full p-1 shadow-xs">
              {(["sm", "base", "lg"] as FontSize[]).map((sz, idx) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setFontSize(sz)}
                  title={`Font size: ${sz}`}
                  className={`px-2.5 py-1 rounded-full text-xs font-bold transition-colors ${
                    fontSize === sz
                      ? "bg-[#9f0712] text-white"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {idx === 0 ? "A-" : idx === 1 ? "A" : "A+"}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-full text-sm font-semibold hover:bg-gray-50 hover:text-[#9f0712] transition-colors shadow-xs"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4" />
                  Share
                </>
              )}
            </button>
          </div>
        </div>

        {/* Devotional Article */}
        {lesson && (
          <article className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 sm:p-10 space-y-8 relative">
            {loading && (
              <div className="absolute inset-0 z-20 flex items-center justify-center bg-white/75 backdrop-blur-[2px] rounded-3xl">
                <div className="w-10 h-10 border-4 border-red-200 border-t-[#9f0712] rounded-full animate-spin" />
              </div>
            )}

            {/* Header */}
            <header className="border-b border-gray-100 pb-6">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#9f0712] bg-red-50 px-3 py-1 rounded-full mb-4">
                <CalendarIcon className="w-3.5 h-3.5" />
                {formattedSelectedDate}
              </div>

              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-gray-900 leading-tight mb-4">
                {lesson.topic}
              </h1>

              {lesson.scriptureInFocus && (
                <div className="flex flex-wrap items-center gap-2 text-gray-800 text-sm sm:text-base">
                  <BookOpen className="w-4 h-4 text-[#9f0712] shrink-0" />
                  <span className="font-semibold text-gray-900">
                    Scripture in Focus:
                  </span>
                  <span>{formatWithBibleLinks(lesson.scriptureInFocus)}</span>
                </div>
              )}
            </header>

            {/* Learn by Heart */}
            {learnByHeartParagraphs.length > 0 && (
              <section className="bg-red-50/70 border-l-4 border-[#9f0712] rounded-r-2xl p-5 sm:p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Heart className="w-5 h-5 text-[#9f0712]" />
                  <h2 className="font-bold text-[#9f0712] uppercase tracking-wider text-xs">
                    Learn by Heart
                  </h2>
                </div>
                <div
                  className={`text-gray-800 font-medium italic space-y-3 ${FONT_SIZE_CLASS[fontSize]}`}
                >
                  {learnByHeartParagraphs.map((paragraph, index) => (
                    <p key={index}>{formatWithBibleLinks(paragraph)}</p>
                  ))}
                </div>
              </section>
            )}

            {/* Message */}
            {messageParagraphs.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <ScrollText className="w-5 h-5 text-gray-700" />
                  <h2 className="font-bold text-gray-900 text-lg">Message</h2>
                </div>
                <div
                  className={`text-gray-800 space-y-4 ${FONT_SIZE_CLASS[fontSize]}`}
                >
                  {messageParagraphs.map((paragraph, index) => (
                    <p key={index}>{formatWithBibleLinks(paragraph)}</p>
                  ))}
                </div>
              </section>
            )}

            {/* Challenge */}
            {lesson.challenge && (
              <section className="bg-amber-50/60 border border-amber-100 rounded-2xl p-5 sm:p-6">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-5 h-5 text-[#9f0712]" />
                  <h2 className="font-bold text-gray-900">
                    Today&apos;s Challenge
                  </h2>
                </div>
                <p className={`text-gray-800 ${FONT_SIZE_CLASS[fontSize]}`}>
                  {formatWithBibleLinks(lesson.challenge)}
                </p>
              </section>
            )}

            {/* Prayer */}
            {lesson.prayer && (
              <section className="bg-gray-50 border border-gray-100 rounded-2xl p-5 sm:p-6">
                <div className="flex items-center gap-2 mb-2">
                  <MessageCircle className="w-5 h-5 text-[#9f0712]" />
                  <h2 className="font-bold text-gray-900">Prayer</h2>
                </div>
                <p
                  className={`text-gray-800 italic ${FONT_SIZE_CLASS[fontSize]}`}
                >
                  {formatWithBibleLinks(lesson.prayer)}
                </p>
              </section>
            )}

            {/* Previous / Next Navigation */}
            <div className="pt-6 border-t border-gray-100 flex items-center justify-between gap-4">
              <button
                onClick={() => handleStepDay(-1)}
                disabled={loading}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold text-sm rounded-full transition-colors disabled:opacity-50"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous Day
              </button>

              <button
                onClick={() => handleStepDay(1)}
                disabled={isNextDisabled}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#9f0712] hover:bg-red-800 text-white font-semibold text-sm rounded-full transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next Day
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </article>
        )}
      </div>

      {/* Floating Toast */}
      {toast.visible && (
        <div className="fixed right-6 bottom-6 z-50 animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div
            className={`px-5 py-3 rounded-xl shadow-lg text-sm font-semibold text-white ${
              toast.type === "success" ? "bg-emerald-600" : "bg-[#9f0712]"
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}
