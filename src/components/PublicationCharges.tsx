import Link from "next/link";
import { SITE_CONFIG } from "@/lib/siteConfig";

export default function PublicationCharges() {
  return (
    <section className="py-8" id="charges">
      <div className="mb-6">
        <h2 className="section-title text-2xl font-bold text-[#07214a]">Publication Charges</h2>
        <p className="text-gray-500 text-sm mt-3">
          Affordable and transparent fee structure — no hidden charges
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-3xl">
        {/* Indian Authors */}
        <div className="pricing-card bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm relative">
          {/* Ribbon */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#0b3370] to-[#d49a1a]" />

          <div className="p-5 sm:p-7 pt-7 sm:pt-8">
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xl sm:text-2xl">🇮🇳</span>
                <h3 className="font-bold text-[#07214a] text-base sm:text-lg">Indian Authors</h3>
              </div>
              <span className="bg-emerald-100 text-emerald-700 text-[11px] sm:text-xs font-bold px-2.5 py-1 rounded-full whitespace-nowrap flex-shrink-0">
                Most Popular
              </span>
            </div>
            <p className="text-sm text-gray-500 mb-5">For authors from Indian institutions</p>

            <div className="text-center py-4 sm:py-5 border-y border-gray-100">
              <p className="text-4xl sm:text-5xl font-black text-[#0b3370]">{SITE_CONFIG.indianFee}</p>
              <p className="text-sm text-gray-400 mt-1">per paper</p>
            </div>

            <ul className="space-y-3 mt-5">
              {[
                "Unique Paper & Publication Number",
                `Official ${SITE_CONFIG.shortName} Watermarked PDF`,
                "Email & WhatsApp Updates / Corrections",
                "Certificate of Publication",
                "Online Indexing & Soft Copy",
              ].map((feat) => (
                <li key={feat} className="flex items-center gap-2 text-sm text-gray-600">
                  <svg className="w-4 h-4 text-[#2f8a4b] flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  {feat}
                </li>
              ))}
            </ul>

            <Link
              href="/submit"
              className="btn-primary mt-6 w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white font-semibold text-sm"
            >
              Submit &amp; Pay {SITE_CONFIG.indianFee}
            </Link>
          </div>
        </div>

        {/* Foreign Authors */}
        <div className="pricing-card bg-gradient-to-br from-[#07214a] to-[#0b3370] rounded-2xl overflow-hidden shadow-sm relative">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#d49a1a] to-[#f2be38]" />

          <div className="p-5 sm:p-7 pt-7 sm:pt-8">
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xl sm:text-2xl">🌍</span>
                <h3 className="font-bold text-white text-base sm:text-lg">Foreign Authors</h3>
              </div>
              <span className="bg-[#d49a1a]/20 text-[#f2be38] text-[11px] sm:text-xs font-bold px-2.5 py-1 rounded-full border border-[#d49a1a]/40 whitespace-nowrap flex-shrink-0">
                International
              </span>
            </div>
            <p className="text-sm text-blue-200/80 mb-5">For authors outside India</p>

            <div className="text-center py-4 sm:py-5 border-y border-white/15">
              <p className="text-4xl sm:text-5xl font-black text-[#f2be38]">{SITE_CONFIG.foreignFee}</p>
              <p className="text-sm text-blue-200/70 mt-1">per paper (USD)</p>
            </div>

            <ul className="space-y-3 mt-5">
              {[
                "Unique Paper & Publication Number",
                `Official ${SITE_CONFIG.shortName} Watermarked PDF`,
                "Email & WhatsApp Updates / Corrections",
                "Certificate of Publication",
                "Priority International Review",
              ].map((feat) => (
                <li key={feat} className="flex items-center gap-2 text-sm text-blue-50">
                  <svg className="w-4 h-4 text-[#f2be38] flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  {feat}
                </li>
              ))}
            </ul>

            <Link
              href="/submit"
              className="btn-accent mt-6 w-full flex items-center justify-center gap-2 py-3 rounded-xl text-[#07214a] font-bold text-sm"
            >
              Submit &amp; Pay {SITE_CONFIG.foreignFee}
            </Link>
          </div>
        </div>
      </div>

      {/* Note */}
      <div className="mt-5 flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4 max-w-3xl">
        <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
        <p className="text-sm text-amber-800">
          <strong>Note:</strong> Payment is requested only after review acceptance via official Email / WhatsApp
          communication. Every published paper receives an official watermark and unique {SITE_CONFIG.shortName} publication number.
        </p>
      </div>
    </section>
  );
}
