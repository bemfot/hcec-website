"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Music,
  Sun,
} from "lucide-react";
import Link from "next/link";

const RESOURCES = [
  {
    title: "Daily Honey",
    subtitle: "Daily Devotional",
    description:
      "Start each morning grounded in Scripture with a focused memory verse, reflection, challenge, and prayer.",
    href: "/Daily-honey",
    icon: Sun,
    accent: "from-amber-500 to-orange-600",
    bgTint: "bg-amber-50 text-amber-700",
  },
  {
    title: "Honey From The Rock",
    subtitle: "Sunday Bible Study",
    description:
      "Weekly Adult & Children Sunday School outlines available in English, French, and Yoruba.",
    href: "/Honey-from-the-rock",
    icon: BookOpen,
    accent: "from-red-600 to-rose-700",
    bgTint: "bg-red-50 text-[#9f0712]",
  },
  {
    title: "Online Bible",
    subtitle: "Read & Search Scripture",
    description:
      "Explore the Holy Bible across KJV, WEB, BBE, French Louis Segond, and Biblica Yoruba translations.",
    href: "/Bible",
    icon: BookMarked,
    accent: "from-indigo-600 to-blue-700",
    bgTint: "bg-indigo-50 text-indigo-700",
  },
  {
    title: "Gospel Hymnal",
    subtitle: "Sacred Songs & Hymns",
    description:
      "Browse and search our church hymnal collection in both English and Yoruba for worship anywhere.",
    href: "/Gospel-hymns",
    icon: Music,
    accent: "from-emerald-500 to-teal-600",
    bgTint: "bg-emerald-50 text-emerald-700",
  },
];

export default function HomeResources() {
  return (
    <section className="py-24 bg-[#f8fafc] border-y border-gray-100">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="max-w-2xl">
            <span className="text-sm font-bold tracking-widest text-[#9f0712] uppercase block mb-3">
              Church Resources
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
              Grow Daily in the Word &amp; Worship
            </h2>
          </div>
          <p className="text-gray-600 max-w-md text-base leading-relaxed">
            Access today&apos;s devotional, Sunday School study guides, Scripture,
            and our church hymnal in one place.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {RESOURCES.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
              >
                <Link
                  href={item.href}
                  className="group h-full flex flex-col justify-between bg-white rounded-3xl p-7 border border-gray-100 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden"
                >
                  <div
                    className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${item.accent} opacity-80 group-hover:opacity-100 transition-opacity`}
                  />

                  <div>
                    <div
                      className={`inline-flex p-3.5 rounded-2xl ${item.bgTint} mb-6`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                      {item.subtitle}
                    </p>
                    <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-[#9f0712] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-gray-100 flex items-center justify-between text-sm font-semibold text-gray-900 group-hover:text-[#9f0712] transition-colors">
                    <span>Open Resource</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
