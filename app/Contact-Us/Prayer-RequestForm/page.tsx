"use client";

import emailjs from "emailjs-com";
import { CheckCircle2, Mail, Phone, Send } from "lucide-react";
import React, { useState } from "react";

const INITIAL_FORM = {
  name: "",
  email: "",
  phone: "",
  country: "Nigeria",
  state: "",
  city: "",
  request: "",
};

export default function PrayerRequestForm() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(null);

    if (!formData.name.trim() || !formData.request.trim()) {
      setStatus({
        type: "error",
        message: "Please provide your name and prayer request before submitting.",
      });
      return;
    }

    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

    if (!serviceId || !templateId || !publicKey) {
      const subject = encodeURIComponent(`Prayer Request from ${formData.name}`);
      const body = encodeURIComponent(
        [
          `Name: ${formData.name}`,
          formData.email ? `Email: ${formData.email}` : "",
          formData.phone ? `Phone: ${formData.phone}` : "",
          `Location: ${[formData.city, formData.state, formData.country].filter(Boolean).join(", ")}`,
          "",
          "Prayer Request:",
          formData.request,
        ]
          .filter((line) => line !== undefined)
          .join("\n")
      );
      window.location.href = `mailto:info@hiscomingevangelicalchurch.org?subject=${subject}&body=${body}`;
      setStatus({
        type: "success",
        message:
          "Your email app has been opened with your prayer request ready to send to our prayer team.",
      });
      setFormData(INITIAL_FORM);
      return;
    }

    setSubmitting(true);
    try {
      await emailjs.send(serviceId, templateId, formData, publicKey);
      setStatus({
        type: "success",
        message:
          "Your prayer request has been sent. Our prayer team is standing in faith with you.",
      });
      setFormData(INITIAL_FORM);
    } catch (err) {
      console.error(err);
      setStatus({
        type: "error",
        message:
          "We could not submit your request right now. Please try again or email info@hiscomingevangelicalchurch.org.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 text-gray-900 placeholder:text-gray-400 text-sm focus:outline-none focus:bg-white focus:border-[#9f0712] focus:ring-2 focus:ring-red-100 transition-all";

  return (
    <section className="py-24 bg-[#f8fafc] px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden shadow-xl border border-gray-100 bg-white">
          {/* Left: Info Panel */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#0a0a0a] via-[#1c0a0c] to-[#4a070d] text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -bottom-24 -right-24 w-72 h-72 rounded-full bg-red-600/20 blur-3xl pointer-events-none" />

            <div className="relative z-10">
              <span className="inline-block text-xs font-bold tracking-widest uppercase text-red-400 mb-4">
                We Stand With You
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold mb-5 leading-tight">
                Submit a Prayer Request
              </h2>
              <p className="text-gray-300 leading-relaxed mb-8 font-light">
                Share your prayer needs with our dedicated prayer team. Every
                request is treated with love, confidentiality, and faith in
                God&apos;s answering power.
              </p>
            </div>

            <div className="relative z-10 space-y-4 pt-8 border-t border-white/10">
              <a
                href="tel:+2348024097119"
                className="flex items-center gap-3 text-gray-200 hover:text-white transition-colors"
              >
                <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-red-400" />
                </span>
                <span className="text-sm font-medium">+234 802 409 7119</span>
              </a>

              <a
                href="mailto:info@hiscomingevangelicalchurch.org"
                className="flex items-center gap-3 text-gray-200 hover:text-white transition-colors break-all"
              >
                <span className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-red-400" />
                </span>
                <span className="text-sm font-medium">
                  info@hiscomingevangelicalchurch.org
                </span>
              </a>
            </div>
          </div>

          {/* Right: Form Panel */}
          <div className="lg:col-span-7 p-8 sm:p-12 bg-white">
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              Drop Your Prayer Request
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              Fields marked with * are required.
            </p>

            {status && (
              <div
                className={`mb-6 p-4 rounded-xl text-sm font-medium flex items-start gap-2.5 ${
                  status.type === "success"
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-red-50 text-red-800 border border-red-200"
                }`}
              >
                {status.type === "success" && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                )}
                <span>{status.message}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Full Name *"
                  className={inputClass}
                />
                <input
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email Address"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Phone Number"
                  className={inputClass}
                />
                <select
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className={inputClass}
                >
                  <option>Nigeria</option>
                  <option>Togo</option>
                  <option>Benin Republic</option>
                  <option>United Kingdom</option>
                  <option>United States</option>
                  <option>Canada</option>
                  <option>Other</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  placeholder="State / Province"
                  className={inputClass}
                />
                <input
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="Town / City"
                  className={inputClass}
                />
              </div>

              <textarea
                name="request"
                required
                value={formData.request}
                onChange={handleChange}
                placeholder="Write your prayer request here... *"
                rows={4}
                className={inputClass}
              />

              <button
                type="submit"
                disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#9f0712] hover:bg-red-800 text-white font-semibold py-3.5 px-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-60"
              >
                <Send className="w-4 h-4" />
                {submitting ? "Sending..." : "Submit Prayer Request"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
