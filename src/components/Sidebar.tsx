"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { SITE_CONFIG, buildMailtoUrl, buildWhatsAppUrl } from "@/lib/siteConfig";

const importantLinks = [
  { label: "Submit Paper (Docs Form)", href: "/submit" },
  { label: "Track Paper Status", href: "/status" },
  { label: "Published Archives", href: "/archives" },
  { label: "Watermark & Paper No. Tool", href: "/watermark" },
  { label: "Editorial Admin Login", href: "/admin" },
  { label: "Google Docs Form", href: SITE_CONFIG.googleFormUrl, external: true },
  { label: "Publication Charges", href: "/#charges" },
];

const indexingLogos = [
  { name: "Google Scholar", abbr: "GS", color: "bg-blue-50 text-[#0b3370] border border-blue-100" },
  { name: "Crossref", abbr: "CR", color: "bg-emerald-50 text-emerald-700 border border-emerald-100" },
  { name: "ResearchGate", abbr: "RG", color: "bg-teal-50 text-teal-700 border border-teal-100" },
  { name: "EBSCO", abbr: "EB", color: "bg-slate-100 text-slate-700 border border-slate-200" },
  { name: "DOAJ", abbr: "DO", color: "bg-amber-50 text-amber-700 border border-amber-100" },
  { name: "Scopus", abbr: "SC", color: "bg-indigo-50 text-indigo-700 border border-indigo-100" },
];

const metaTags = [
  `ISSN: ${SITE_CONFIG.issn}`,
  `E-ISSN: ${SITE_CONFIG.eIssn}`,
  `${SITE_CONFIG.volume}, ${SITE_CONFIG.issue}`,
  SITE_CONFIG.issuePeriod,
  "Frequency: Bi-Monthly",
  "Language: English",
  `Publisher: ${SITE_CONFIG.shortName} Pub.`,
  "Country: India",
  "Discipline: Multidisciplinary",
  "Open Access",
];

export default function Sidebar() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchVolume, setSearchVolume] = useState("all");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (q.toUpperCase().startsWith("AIJMR-")) {
      router.push(`/status?id=${encodeURIComponent(q)}`);
      return;
    }
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (searchVolume !== "all") params.set("volume", searchVolume);
    router.push(`/archives${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const waCorrectionUrl = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.shortName} Team, I want journal info / to report a correction (गलतियाँ) for my paper.`
  );
  const emailCorrectionUrl = buildMailtoUrl(
    `Journal Info / Correction – ${SITE_CONFIG.shortName}`,
    `Hello ${SITE_CONFIG.shortName} Team,\n\nPaper ID / Publication Number:\nQuery or Correction Details:\n`
  );

  return (
    <aside className="space-y-6">
      {/* Live Search Paper Widget */}
      <div className="sidebar-widget bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <h3 className="font-bold text-[#07214a] mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-[#0b3370]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          Search Paper / Track ID
        </h3>
        <form onSubmit={handleSearch} className="space-y-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Title / Author / AIJMR-2026-…"
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#0b3370] focus:ring-1 focus:ring-[#0b3370] transition-colors"
          />
          <select
            value={searchVolume}
            onChange={(e) => setSearchVolume(e.target.value)}
            className="w-full px-4 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none focus:border-[#0b3370] transition-colors bg-white"
          >
            <option value="all">All Issues</option>
            <option value="Vol. 11">Vol. 11 (2026)</option>
            <option value="Vol. 10">Vol. 10 (2025)</option>
            <option value="Vol. 9">Vol. 9 (2024)</option>
          </select>
          <button
            type="submit"
            className="btn-primary w-full py-2.5 rounded-lg text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            Search
          </button>
        </form>
      </div>

      {/* Call for Paper Widget */}
      <div className="sidebar-widget bg-gradient-to-br from-[#07214a] via-[#0b3370] to-[#165a9d] rounded-xl p-5 shadow-sm text-white">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-2 h-2 bg-[#f2be38] rounded-full animate-pulse" />
          <h3 className="font-bold text-sm uppercase tracking-wide text-[#f2be38]">Call for Paper</h3>
        </div>
        <p className="text-xs text-blue-50 mb-1 font-semibold">
          {SITE_CONFIG.volume} | {SITE_CONFIG.issue}
        </p>
        <p className="text-xs text-blue-200 mb-4">{SITE_CONFIG.issuePeriod}</p>
        <div className="bg-white/15 rounded-lg p-3 mb-4 space-y-1.5 backdrop-blur-sm">
          <div className="flex justify-between text-xs">
            <span className="text-blue-100">Submission Mode</span>
            <span className="font-bold text-white">Docs Form</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-blue-100">Updates &amp; Corrections</span>
            <span className="font-bold text-white">Email / WhatsApp</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-blue-100">Post-Publish</span>
            <span className="font-bold text-[#f2be38]">Watermark &amp; No.</span>
          </div>
        </div>
        <div className="space-y-2">
          <Link
            href="/submit"
            className="block w-full bg-[#d49a1a] hover:bg-[#e8b42a] text-[#07214a] text-center py-2.5 rounded-lg text-sm font-bold transition-colors"
          >
            Submit Paper Now →
          </Link>
          <Link
            href="/status"
            className="block w-full bg-white/15 hover:bg-white/25 text-white text-center py-2 rounded-lg text-xs font-semibold transition-colors"
          >
            Track Paper Status
          </Link>
        </div>
      </div>

      {/* Info & Corrections via Email / WhatsApp Widget */}
      <div className="sidebar-widget bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <h3 className="font-bold text-[#07214a] mb-2 text-sm flex items-center gap-2">
          <svg className="w-4 h-4 text-[#2f8a4b]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
          Journal Info &amp; Corrections
        </h3>
        <p className="text-xs text-gray-500 mb-3 leading-relaxed">
          Need journal details or spotted a mistake (गलतियाँ)? Contact the editorial desk directly:
        </p>
        <div className="grid grid-cols-2 gap-2">
          <a
            href={waCorrectionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="py-2 rounded-lg bg-[#2f8a4b] hover:bg-[#236d3a] text-white text-xs font-semibold text-center transition-colors"
          >
            WhatsApp
          </a>
          <a
            href={emailCorrectionUrl}
            className="py-2 rounded-lg bg-[#0b3370] hover:bg-[#07214a] text-white text-xs font-semibold text-center transition-colors"
          >
            Email Desk
          </a>
        </div>
      </div>

      {/* Important Links */}
      <div className="sidebar-widget bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <h3 className="font-bold text-[#07214a] mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-[#0b3370]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
          Important Links
        </h3>
        <ul className="space-y-1.5">
          {importantLinks.map((link) => (
            <li key={link.label}>
              {link.external ? (
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-gray-600 hover:text-[#0b3370] py-1.5 border-b border-gray-50 transition-colors group"
                >
                  <svg className="w-3.5 h-3.5 text-[#d49a1a] flex-shrink-0 group-hover:translate-x-0.5 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                  {link.label}
                </a>
              ) : (
                <Link
                  href={link.href}
                  className="flex items-center gap-2 text-sm text-gray-600 hover:text-[#0b3370] py-1.5 border-b border-gray-50 transition-colors group"
                >
                  <svg className="w-3.5 h-3.5 text-[#d49a1a] flex-shrink-0 group-hover:translate-x-0.5 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                  {link.label}
                </Link>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Indexing Partners */}
      <div className="sidebar-widget bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <h3 className="font-bold text-[#07214a] mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-[#0b3370]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064" />
          </svg>
          Indexing &amp; Abstracting
        </h3>
        <div className="grid grid-cols-3 gap-2">
          {indexingLogos.map((logo) => (
            <div
              key={logo.name}
              className={`${logo.color} rounded-lg p-3 flex flex-col items-center justify-center text-center gap-1 cursor-default`}
              title={logo.name}
            >
              <span className="text-lg font-black">{logo.abbr}</span>
              <span className="text-[10px] font-medium leading-tight opacity-85">{logo.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* About Journal Meta Pills */}
      <div className="sidebar-widget bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <h3 className="font-bold text-[#07214a] mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-[#0b3370]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          About Journal
        </h3>
        <div className="flex flex-wrap gap-2">
          {metaTags.map((tag) => (
            <span
              key={tag}
              className="tag-pill px-3 py-1.5 border border-gray-200 text-gray-600 text-xs font-medium rounded-full cursor-default bg-gray-50 transition-all"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
}
