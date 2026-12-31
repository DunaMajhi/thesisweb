import { SITE_CONFIG, buildMailtoUrl, buildWhatsAppUrl } from "@/lib/siteConfig";

export default function UtilityBar() {
  const items = [
    {
      icon: (
        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ),
      text: "Peer Reviewed & Refereed",
    },
    {
      icon: (
        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
      ),
      text: "Multidisciplinary Journal",
    },
    {
      icon: (
        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
        </svg>
      ),
      text: `Low Cost ${SITE_CONFIG.indianFee}`,
    },
  ];

  const emailLink = buildMailtoUrl(
    `Journal Inquiry / Correction – ${SITE_CONFIG.shortName}`,
    `Hello ${SITE_CONFIG.shortName} Editorial Team,\n\nI would like to share a query or correction regarding:\nPaper ID (if any):\nDetails:\n`
  );

  const waLink = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.shortName} Team, I need information or want to report a correction regarding a journal paper.`
  );

  return (
    <div className="utility-bar-bg text-white py-2 overflow-x-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 sm:gap-6 min-w-max">
          {/* Left highlights */}
          <div className="flex items-center gap-3 sm:gap-5">
            {items.map((item, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs font-medium whitespace-nowrap">
                <span className="text-[#e8b42a]">{item.icon}</span>
                <span className="text-blue-50">{item.text}</span>
                {i < items.length - 1 && (
                  <span className="ml-2 sm:ml-3 text-blue-300/40">|</span>
                )}
              </div>
            ))}
          </div>

          {/* Right Email & WhatsApp quick links for info & corrections */}
          <div className="flex items-center gap-4 text-xs font-medium whitespace-nowrap">
            <a
              href={emailLink}
              className="inline-flex items-center gap-1.5 text-blue-50 hover:text-[#f2be38] transition-colors"
              title="Email for Journal Info & Corrections"
            >
              <svg className="w-3.5 h-3.5 text-[#e8b42a]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span>{SITE_CONFIG.email}</span>
            </a>
            <span className="text-blue-300/40">|</span>
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-emerald-200 hover:text-emerald-100 transition-colors"
              title="WhatsApp for Updates & Corrections"
            >
              <span className="w-2 h-2 rounded-full bg-[#25D366] inline-block" />
              <span>WhatsApp Updates</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
