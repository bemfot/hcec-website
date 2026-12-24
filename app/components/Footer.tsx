"use client";

import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import {
  FaEnvelope,
  FaFacebookF,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaYoutube,
} from "react-icons/fa";

export default function Footer() {
  const currentYear = new Date().getFullYear();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="bg-gray-950 text-gray-300 pt-20 pb-10 border-t border-gray-900">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">
          {/* Brand & Mission */}
          <div className="flex flex-col space-y-6">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/assets/HCEC_LOGO.png"
                alt="HCEC Logo"
                width={64}
                height={64}
                className="rounded-full opacity-95 hover:opacity-100 transition-opacity"
              />
              <div>
                <p className="font-extrabold text-sm tracking-widest text-white uppercase">
                  His Coming
                </p>
                <p className="text-[11px] tracking-[0.18em] text-red-400 uppercase font-semibold">
                  Evangelical Church
                </p>
              </div>
            </Link>
            <p className="text-sm text-gray-400 leading-relaxed font-light">
              His Coming Evangelical Church is dedicated to spreading the gospel
              of Jesus Christ, making disciples, and preparing souls for His
              glorious return.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-6 tracking-wide">
              Quick Links
            </h3>
            <ul className="space-y-3.5 text-sm font-light">
              <li>
                <Link
                  href="/Daily-honey"
                  className="hover:text-red-400 transition-colors"
                >
                  Daily Honey Devotional
                </Link>
              </li>
              <li>
                <Link
                  href="/Honey-from-the-rock"
                  className="hover:text-red-400 transition-colors"
                >
                  Honey From The Rock
                </Link>
              </li>
              <li>
                <Link
                  href="/Bible"
                  className="hover:text-red-400 transition-colors"
                >
                  Online Bible
                </Link>
              </li>
              <li>
                <Link
                  href="/Gospel-hymns"
                  className="hover:text-red-400 transition-colors"
                >
                  Gospel Hymns
                </Link>
              </li>
              <li>
                <Link
                  href="/Upcoming-Programs"
                  className="hover:text-red-400 transition-colors"
                >
                  Upcoming Programs
                </Link>
              </li>
              <li>
                <Link
                  href="/Online-Giving"
                  className="hover:text-red-400 transition-colors"
                >
                  Online Giving
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-6 tracking-wide">
              Contact Us
            </h3>
            <ul className="space-y-4 text-sm font-light">
              <li className="flex items-start gap-3">
                <FaMapMarkerAlt className="w-4 h-4 text-red-500 mt-1 flex-shrink-0" />
                <span className="text-gray-400 leading-relaxed">
                  Ajao Village, Bare Junction, Old Lagos Road, Alomaja, Ibadan.
                </span>
              </li>
              <li className="flex items-center gap-3">
                <FaPhoneAlt className="w-4 h-4 text-red-500 flex-shrink-0" />
                <a
                  href="tel:+2349060993734"
                  className="text-gray-400 hover:text-white transition-colors"
                >
                  +234 906 099 3734
                </a>
              </li>
              <li className="flex items-center gap-3">
                <FaEnvelope className="w-4 h-4 text-red-500 flex-shrink-0" />
                <a
                  href="mailto:info@hiscomingevangelicalchurch.org"
                  className="text-gray-400 hover:text-white transition-colors break-all"
                >
                  info@hiscomingevangelicalchurch.org
                </a>
              </li>
            </ul>
          </div>

          {/* Socials & Stay Connected */}
          <div>
            <h3 className="text-white font-semibold text-lg mb-6 tracking-wide">
              Connect With Us
            </h3>
            <div className="flex gap-3 mb-8">
              <a
                href="https://www.facebook.com/profile.php?id=100067408456230&mibextid=ZbWKwL"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="HCEC Facebook"
                className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center hover:bg-blue-600 hover:text-white transition-all duration-300"
              >
                <FaFacebookF />
              </a>
              <a
                href="https://www.youtube.com/@HCEC-lnt"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="HCEC YouTube"
                className="w-10 h-10 rounded-full bg-gray-900 flex items-center justify-center hover:bg-red-600 hover:text-white transition-all duration-300"
              >
                <FaYoutube />
              </a>
            </div>

            <form className="flex flex-col gap-2" onSubmit={handleSubscribe}>
              <label
                htmlFor="footer-newsletter"
                className="text-xs text-gray-400 font-medium tracking-wide uppercase"
              >
                Stay updated on church programs
              </label>
              {subscribed ? (
                <p className="text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 rounded-lg px-3 py-2.5">
                  Thank you for connecting with us!
                </p>
              ) : (
                <div className="flex">
                  <input
                    id="footer-newsletter"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="bg-gray-900 border border-gray-800 text-white text-sm px-4 py-2.5 rounded-l-lg focus:outline-none focus:border-red-500 w-full"
                  />
                  <button
                    type="submit"
                    className="bg-[#9f0712] hover:bg-red-700 text-white px-4 py-2.5 rounded-r-lg font-medium text-sm transition-colors shrink-0"
                  >
                    Join
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-gray-900 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-light text-gray-500">
          <p>
            © {currentYear} His Coming Evangelical Church. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link
              href="/About-Us/our-beliefs"
              className="hover:text-white transition-colors"
            >
              Our Beliefs
            </Link>
            <Link
              href="/Contact-Us/Our-Locations"
              className="hover:text-white transition-colors"
            >
              Church Locations
            </Link>
            <Link
              href="/Contact-Us/Get-In-Touch"
              className="hover:text-white transition-colors"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
