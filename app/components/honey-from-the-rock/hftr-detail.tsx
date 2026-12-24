"use client";

import {
  BookOpen,
  Calendar,
  Check,
  HelpCircle,
  Lightbulb,
  List,
  Share2,
  Target,
  X,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { formatWithBibleLinks } from "../BibleLinkFormatter";
import { HFTR } from "./types";

type FontSize = "sm" | "base" | "lg";

const FONT_SIZE_CLASS: Record<FontSize, string> = {
  sm: "text-sm leading-relaxed",
  base: "text-base leading-relaxed",
  lg: "text-lg leading-loose",
};

export const HftrDetail: React.FC<{
  lesson: HFTR;
  onClose: () => void;
  language?: string;
}> = ({ lesson, onClose, language = "english" }) => {
  const [fontSize, setFontSize] = useState<FontSize>("base");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  const formattedDate = new Date(lesson.date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const introParagraphs = lesson.introduction
    ? lesson.introduction
        .split(/\n+/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [];

  const handleShare = async () => {
    const label = lesson.lessonLabel || `Lesson ${lesson.lessonNumber}`;
    const text = [
      `Honey From The Rock — ${label}: ${lesson.topic}`,
      `Date: ${formattedDate}`,
      lesson.objective ? `Objective: ${lesson.objective}` : "",
      lesson.memoryVerse ? `Memory Verse: ${lesson.memoryVerse}` : "",
      lesson.verses ? `Scripture References: ${lesson.verses}` : "",
      lesson.introduction || "",
    ]
      .filter(Boolean)
      .join("\n\n");

    try {
      if (typeof navigator !== "undefined" && navigator.share) {
        await navigator.share({ title: lesson.topic, text });
      } else if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <div
      className="fixed inset-0 bg-[#0a0a0a]/60 backdrop-blur-sm z-50 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="min-h-full flex items-center justify-center p-4 py-8"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="hftr-lesson-title"
          className="bg-white rounded-3xl max-w-5xl w-full relative shadow-2xl overflow-hidden"
        >
          <div className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-gray-100 p-5 sm:p-6 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <span
                  className="text-sm sm:text-base font-bold px-3.5 py-1.5 rounded-full text-white"
                  style={{ backgroundColor: "#9f0712" }}
                >
                  {lesson.lessonLabel || `Lesson ${lesson.lessonNumber}`}
                </span>
                <div className="flex items-center gap-1.5 text-sm text-gray-500">
                  <Calendar className="w-4 h-4" />
                  <span>{formattedDate}</span>
                </div>
              </div>
              <h2
                id="hftr-lesson-title"
                className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight"
              >
                {lesson.topic}
              </h2>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-start shrink-0">
              <div className="inline-flex items-center bg-gray-100 rounded-full p-1">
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
                title="Share or copy lesson"
                className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
              >
                {copied ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Share2 className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close lesson"
                className="p-2 rounded-full bg-gray-100 hover:bg-red-50 text-gray-600 hover:text-[#9f0712] transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className={`p-6 sm:p-8 space-y-6 ${FONT_SIZE_CLASS[fontSize]}`}>
            {lesson.objective && (
              <div className="p-5 bg-red-50/70 rounded-2xl border border-red-100">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-5 h-5 text-[#9f0712]" />
                  <h3 className="font-bold text-gray-900 text-base">
                    Lesson Objective
                  </h3>
                </div>
                <p className="text-gray-800">
                  {formatWithBibleLinks(lesson.objective, language)}
                </p>
              </div>
            )}

            {lesson.memoryVerse && (
              <div
                className="p-5 bg-gray-50 rounded-r-2xl border-l-4"
                style={{ borderLeftColor: "#9f0712" }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <BookOpen className="w-5 h-5 text-[#9f0712]" />
                  <h3 className="font-bold text-gray-900 text-base">
                    Memory Verse
                  </h3>
                </div>
                <p className="text-gray-800 italic font-medium">
                  {formatWithBibleLinks(lesson.memoryVerse, language)}
                </p>
              </div>
            )}

            {lesson.verses && (
              <div>
                <h3 className="font-bold text-gray-900 text-base mb-2">
                  Scripture References
                </h3>
                <p className="text-gray-700">
                  {formatWithBibleLinks(lesson.verses, language)}
                </p>
              </div>
            )}

            {introParagraphs.length > 0 && (
              <div>
                <h3 className="font-bold text-gray-900 text-lg mb-3">
                  Introduction
                </h3>
                <div className="space-y-3 text-gray-800">
                  {introParagraphs.map((para, idx) => (
                    <p key={idx}>{formatWithBibleLinks(para, language)}</p>
                  ))}
                </div>
              </div>
            )}

            {lesson.lessonOutline && lesson.lessonOutline.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <List className="w-5 h-5 text-[#9f0712]" />
                  <h3 className="font-bold text-gray-900 text-lg">
                    Lesson Outline
                  </h3>
                </div>
                <div className="space-y-3">
                  {lesson.lessonOutline.map((point, idx) => (
                    <div key={idx} className="flex gap-3 items-start">
                      <span
                        className="font-bold text-white text-xs w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                        style={{ backgroundColor: "#9f0712" }}
                      >
                        {idx + 1}
                      </span>
                      <p className="text-gray-800 flex-1">
                        {formatWithBibleLinks(point, language)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {lesson.questions && lesson.questions.length > 0 && (
              <div className="p-5 bg-slate-50 border border-slate-100 rounded-2xl">
                <div className="flex items-center gap-2 mb-3">
                  <HelpCircle className="w-5 h-5 text-[#9f0712]" />
                  <h3 className="font-bold text-gray-900 text-lg">
                    Discussion Questions
                  </h3>
                </div>
                <div className="space-y-3">
                  {lesson.questions.map((question, idx) => (
                    <div key={idx} className="flex gap-3">
                      <span className="font-bold text-[#9f0712]">
                        {idx + 1}.
                      </span>
                      <p className="text-gray-800 flex-1">
                        {formatWithBibleLinks(question, language)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {lesson.lifeApplication && lesson.lifeApplication.length > 0 && (
              <div className="p-5 rounded-2xl bg-[#fff5f5] border border-red-100">
                <div className="flex items-center gap-2 mb-3">
                  <Lightbulb className="w-5 h-5 text-[#9f0712]" />
                  <h3 className="font-bold text-gray-900 text-lg">
                    Life Application
                  </h3>
                </div>
                <div className="space-y-3">
                  {lesson.lifeApplication.map((application, idx) => (
                    <div key={idx} className="flex gap-3">
                      <span className="font-bold text-[#9f0712]">
                        {idx + 1}.
                      </span>
                      <p className="text-gray-800 flex-1">
                        {formatWithBibleLinks(application, language)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
