"use client";

import {
  Baby,
  BookOpen,
  Calendar as CalendarIcon,
  ChevronLeft,
  Users,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { CalendarView } from "../components/honey-from-the-rock/calendar-view";
import { HftrDetail } from "../components/honey-from-the-rock/hftr-detail";
import { HFTR } from "../components/honey-from-the-rock/types";

const CATEGORIES = [
  {
    id: "adult-english",
    title: "HFTR ADULT ENGLISH",
    description: "Deep Bible study lessons for spiritual growth in English.",
    icon: Users,
    gradient: "from-blue-500 to-indigo-600",
  },
  {
    id: "adult-french",
    title: "HFTR ADULT FRENCH",
    description: "Leçons d'étude biblique pour la croissance spirituelle.",
    icon: Users,
    gradient: "from-purple-500 to-pink-600",
  },
  {
    id: "adult-yoruba",
    title: "HFTR ADULT YORUBA",
    description: "Ẹ̀kọ́ Bíbélì ìjìnlẹ̀ fún ìdàgbàsókè nínú ẹ̀mí ní èdè Yorùbá.",
    icon: Users,
    gradient: "from-amber-500 to-yellow-600",
  },
  {
    id: "children-english",
    title: "HFTR CHILDREN ENGLISH",
    description: "Engaging Bible lessons tailored for children.",
    icon: Baby,
    gradient: "from-emerald-400 to-teal-500",
  },
  {
    id: "children-french",
    title: "HFTR CHILDREN FRENCH",
    description: "Leçons bibliques engageantes adaptées aux enfants.",
    icon: Baby,
    gradient: "from-orange-400 to-red-500",
  },
  {
    id: "children-yoruba",
    title: "HFTR CHILDREN YORUBA",
    description: "Ẹ̀kọ́ Bíbélì tí ó ṣe pàtàkì fún àwọn ọmọdé ní èdè Yorùbá.",
    icon: Baby,
    gradient: "from-rose-500 to-red-600",
  },
];

function getCurrentSunday(): Date {
  const today = new Date();
  const day = today.getDay();
  const target = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  // On Saturday (day 6), Sunday's lesson is already released -> jump to tomorrow (Sunday)
  if (day === 6) {
    target.setDate(target.getDate() + 1);
  } else {
    target.setDate(target.getDate() - day);
  }
  return target;
}

const HFTRPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<HFTR | null>(null);
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (toastMessage) {
      const timer = setTimeout(() => setToastMessage(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [toastMessage]);

  const renderCategories = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
      {CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        return (
          <div
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className="group relative overflow-hidden rounded-2xl bg-white p-8 shadow-sm border border-gray-100 hover:shadow-xl transition-all duration-300 cursor-pointer hover:-translate-y-1"
          >
            <div
              className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${cat.gradient} opacity-10 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-500`}
            />
            <div className="relative z-10 flex items-start justify-between">
              <div>
                <div
                  className={`inline-flex p-3 rounded-xl bg-gradient-to-br ${cat.gradient} mb-6 shadow-lg text-white`}
                >
                  <Icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {cat.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {cat.description}
                </p>
              </div>
              <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-gray-100 transition-colors shrink-0">
                <ChevronLeft className="w-5 h-5 text-gray-400 group-hover:text-gray-600 rotate-180 transition-colors" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  const handleDateSelect = async (date: Date) => {
    if (!activeCategory || loadingLesson) return;

    setToastMessage(null);
    setSelectedLesson(null);
    setLoadingLesson(true);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const dateStr = `${year}-${month}-${day}`;

    let type = "adult";
    let language = "english";
    if (activeCategory === "adult-french") {
      language = "french";
    } else if (activeCategory === "adult-yoruba") {
      language = "yoruba";
    } else if (activeCategory === "children-english") {
      type = "children";
    } else if (activeCategory === "children-french") {
      type = "children";
      language = "french";
    } else if (activeCategory === "children-yoruba") {
      type = "children";
      language = "yoruba";
    }

    try {
      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL?.startsWith("http")
        ? process.env.NEXT_PUBLIC_BASE_URL
        : `http://${process.env.NEXT_PUBLIC_BASE_URL}`;

      const res = await fetch(
        `${baseUrl}/honey-from-the-rock?type=${type}&language=${language}&date=${dateStr}`
      );

      if (res.ok) {
        const result = await res.json();
        const lesson = result.data;
        if (lesson) {
          const rawLesson = lesson.lessonNumber ?? lesson.lesson;
          const parsedLessonNumber =
            typeof rawLesson === "number"
              ? rawLesson
              : parseInt(String(rawLesson ?? "").match(/\d+/)?.[0] ?? "", 10) ||
                0;

          setSelectedLesson({
            _id: lesson._id,
            topic: lesson.topic,
            lessonNumber: parsedLessonNumber,
            lessonLabel: parsedLessonNumber
              ? undefined
              : lesson.lesson || undefined,
            date: lesson.date,
            objective: lesson.objective,
            memoryVerse: lesson.memoryVerse,
            verses: lesson.verses || lesson.verse,
            introduction: lesson.introduction,
            lessonOutline: lesson.lessonOutline?.length
              ? lesson.lessonOutline
              : lesson.focus || [],
            questions: lesson.questions || [],
            lifeApplication: lesson.lifeApplication?.length
              ? lesson.lifeApplication
              : lesson.pointForAction || [],
          });
        } else {
          setToastMessage("Lesson content is not yet available for this date.");
        }
      } else if (res.status === 404) {
        setToastMessage("Lesson content is not yet available for this date.");
      } else {
        setToastMessage("Failed to fetch lesson. Please try again.");
      }
    } catch (error) {
      console.error(error);
      setToastMessage("Failed to fetch lesson. Please try again.");
    } finally {
      setLoadingLesson(false);
    }
  };

  const renderCalendar = () => (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 relative">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <button
          onClick={() => setActiveCategory(null)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-gray-200 text-sm font-semibold text-gray-700 hover:text-gray-900 hover:bg-gray-50 transition-colors shadow-xs"
        >
          <ChevronLeft className="w-4 h-4" />
          Back to Categories
        </button>

        <button
          onClick={() => handleDateSelect(getCurrentSunday())}
          disabled={loadingLesson}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#9f0712] hover:bg-red-800 text-white text-sm font-semibold shadow-sm hover:shadow-md transition-all disabled:opacity-60"
        >
          <BookOpen className="w-4 h-4" />
          This Sunday&apos;s Lesson
        </button>
      </div>

      <div className="mb-6 flex items-center gap-2">
        <CalendarIcon className="w-5 h-5 text-[#9f0712]" />
        <p className="text-gray-600 font-medium">
          Select a Sunday to view the lesson.
        </p>
      </div>

      <div className="relative">
        <CalendarView onSelectDate={handleDateSelect} />

        {loadingLesson && (
          <div className="absolute inset-0 z-30 rounded-3xl flex items-center justify-center bg-white/75 backdrop-blur-[2px]">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-red-200 border-t-[#9f0712] rounded-full animate-spin" />
              <p className="text-sm font-semibold text-gray-700">
                Loading lesson...
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen mt-[5rem] bg-[#f8fafc]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="mb-10 text-center max-w-3xl mx-auto">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-red-50 text-[#9f0712] text-xs font-bold uppercase tracking-widest mb-4 border border-red-100">
            Sunday School Study
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
            Honey From The Rock
          </h1>
          <p className="text-lg text-gray-600">
            {activeCategory
              ? CATEGORIES.find((c) => c.id === activeCategory)?.title
              : "Select a category to view the deep Bible study lessons tailored for you."}
          </p>
        </div>

        {activeCategory ? renderCalendar() : renderCategories()}
      </div>

      {toastMessage && (
        <div className="fixed right-6 bottom-6 z-50 bg-[#9f0712] text-white px-5 py-3 rounded-xl shadow-lg text-sm font-semibold animate-in fade-in slide-in-from-bottom-4 duration-300">
          {toastMessage}
        </div>
      )}

      {selectedLesson && (
        <HftrDetail
          lesson={selectedLesson}
          onClose={() => setSelectedLesson(null)}
          language={
            activeCategory?.includes("french")
              ? "french"
              : activeCategory?.includes("yoruba")
              ? "yoruba"
              : "english"
          }
        />
      )}
    </div>
  );
};

export default HFTRPage;
