import { SITE_CONFIG, buildMailtoUrl, buildWhatsAppUrl } from "@/lib/siteConfig";

export default function UtilityBar() {
  const emailLink = buildMailtoUrl(
    `Journal Inquiry / Correction – ${SITE_CONFIG.shortName}`,
    `Hello ${SITE_CONFIG.shortName} Editorial Team,\n\nI would like to share a query or correction regarding:\nPaper ID (if any):\nDetails:\n`
  );

  const waLink = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.shortName} Team, I need information or want to report a correction regarding a journal paper.`
  );

  return (
    <div className="utility-bar-bg text-white py-2">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-medium">
          {/* Left highlights — concise on mobile, full on desktop */}
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <svg className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#e8b42a] flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="text-blue-50">Peer Reviewed</span>
            </span>
            <span className="hidden md:inline text-blue-300/40">|</span>
            <span className="hidden md:inline-flex items-center gap-1 whitespace-nowrap text-blue-50">
              Multidisciplinary
            </span>
            <span className="text-blue-300/40">|</span>
            <span className="whitespace-nowrap font-bold text-[#f2be38]">
              {SITE_CONFIG.indianFee}
            </span>
          </div>

          {/* Right Email & WhatsApp quick actions */}
          <div className="flex items-center gap-2.5 sm:gap-4 flex-shrink-0">
            <a
              href={emailLink}
              className="inline-flex items-center gap-1 text-blue-50 hover:text-[#f2be38] transition-colors whitespace-nowrap"
              title="Email for Journal Info & Corrections"
            >
              <svg className="w-3.5 h-3.5 text-[#e8b42a] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span className="sm:hidden">Email</span>
              <span className="hidden sm:inline">{SITE_CONFIG.email}</span>
            </a>
            <span className="text-blue-300/40">|</span>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-emerald-200 hover:text-emerald-100 transition-colors whitespace-nowrap"
              title="WhatsApp for Updates & Corrections"
            >
              <span className="w-2 h-2 rounded-full bg-[#25D366] flex-shrink-0" />
              <span className="sm:hidden">WhatsApp</span>
              <span className="hidden sm:inline">WhatsApp Updates</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
