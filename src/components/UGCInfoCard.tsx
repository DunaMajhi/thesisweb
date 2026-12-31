import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG, buildMailtoUrl, buildWhatsAppUrl } from "@/lib/siteConfig";

export default function UGCInfoCard() {
  const emailCorrectionUrl = buildMailtoUrl(
    `Journal Info / Correction Request – ${SITE_CONFIG.shortName}`,
    `Hello ${SITE_CONFIG.shortName} Editorial Team,\n\nI would like to request information or report a correction:\nPaper Number / ID:\nMessage:\n`
  );

  const whatsappInfoUrl = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.shortName}, I need journal information / want to report a correction (गलतियाँ) for my paper.`
  );

  return (
    <section id="about" className="py-8">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#07214a] via-[#0b3370] to-[#165a9d] px-4 sm:px-6 py-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full overflow-hidden bg-white border border-[#e8b42a] flex-shrink-0 relative">
            <Image
              src={SITE_CONFIG.logoPath}
              alt={SITE_CONFIG.shortName}
              fill
              sizes="36px"
              className="object-contain"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-white font-bold text-sm sm:text-lg leading-tight">
              About {SITE_CONFIG.shortName} — {SITE_CONFIG.fullName}
            </h2>
            <p className="text-[11px] text-[#f2be38] font-medium mt-0.5">{SITE_CONFIG.tagline}</p>
          </div>
          <span className="hidden sm:inline-block bg-[#d49a1a] text-[#07214a] text-xs px-3 py-1 rounded-full font-bold flex-shrink-0 whitespace-nowrap">
            {SITE_CONFIG.year} Edition
          </span>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6">
          <div className="grid md:grid-cols-3 gap-6">
            {/* Text content */}
            <div className="md:col-span-2 space-y-3">
              <p className="text-gray-700 text-sm leading-relaxed">
                <strong className="text-[#0b3370]">
                  {SITE_CONFIG.shortName} ({SITE_CONFIG.fullName})
                </strong>{" "}
                is a peer-reviewed, refereed, open-access multidisciplinary international journal committed to{" "}
                <em>&ldquo;{SITE_CONFIG.tagline}&rdquo;</em>. We publish original research papers, review articles,
                case studies, and short communications across science, technology, education, humanities, arts,
                commerce, and interdisciplinary domains.
              </p>
              <p className="text-gray-700 text-sm leading-relaxed">
                Authors submit manuscripts through our <strong>Docs Form</strong> (`.doc/.docx` upload or Google Form).
                All journal information, review status, and <strong>corrections / errors (गलतियाँ)</strong> are shared
                directly via <strong>Email and WhatsApp</strong>. Once published, every paper receives an official{" "}
                <strong>{SITE_CONFIG.shortName} watermark and unique publication number</strong>.
              </p>
              <div className="flex flex-wrap gap-2 mt-4">
                {[
                  "Peer Reviewed",
                  "Docs Form Submit",
                  "Email & WhatsApp Updates",
                  "Official Watermark",
                  "Unique Paper Number",
                ].map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-blue-50 border border-blue-200 text-[#0b3370] text-xs font-semibold rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-3">
              {[
                { val: "7.82", label: "Impact Factor" },
                { val: "14+", label: "H-Index" },
                { val: "2500+", label: "Papers Published" },
                { val: "48+", label: "Countries" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-gradient-to-br from-[#f8fafc] to-blue-50/70 border border-blue-100 rounded-xl p-4 text-center"
                >
                  <p className="text-2xl font-black text-[#0b3370]">{stat.val}</p>
                  <p className="text-xs text-gray-500 mt-1 font-medium">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Workflow Callout Banner for Email/WhatsApp Corrections */}
          <div className="mt-5 p-4 rounded-xl bg-amber-50/80 border border-[#d49a1a]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-gray-700 leading-relaxed">
              <strong className="text-[#07214a]">Journal Info &amp; Corrections (जानकारी व गलतियाँ):</strong>{" "}
              Receive review feedback, formatting corrections, and publication confirmation directly on Email or WhatsApp.
            </div>
            <div className="flex gap-2 w-full sm:w-auto flex-shrink-0">
              <a
                href={emailCorrectionUrl}
                className="flex-1 sm:flex-initial justify-center inline-flex items-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-lg bg-[#0b3370] text-white text-xs font-semibold hover:bg-[#07214a] transition-colors"
              >
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Email Us
              </a>
              <a
                href={whatsappInfoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-initial justify-center inline-flex items-center gap-1.5 px-3.5 py-2.5 sm:py-2 rounded-lg bg-[#2f8a4b] text-white text-xs font-semibold hover:bg-[#236d3a] transition-colors"
              >
                WhatsApp Us
              </a>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="mt-6 flex flex-col sm:flex-row flex-wrap gap-2.5 sm:gap-3">
            <Link
              href="/submit"
              className="btn-primary w-full sm:w-auto justify-center inline-flex items-center gap-2 px-5 py-3 sm:py-2.5 rounded-full text-white text-sm font-semibold"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Submit Paper (Docs Form)
            </Link>
            <Link
              href="/watermark"
              className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-5 py-3 sm:py-2.5 rounded-full border-2 border-[#0b3370] text-[#0b3370] hover:bg-[#0b3370] hover:text-white transition-all text-sm font-semibold"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Watermark &amp; Number Tool
            </Link>
            <a
              href={SITE_CONFIG.googleFormUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-accent w-full sm:w-auto justify-center inline-flex items-center gap-2 px-5 py-3 sm:py-2.5 rounded-full text-[#07214a] text-sm font-bold"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              Open Google Docs Form
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
