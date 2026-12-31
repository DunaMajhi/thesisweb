import Link from "next/link";
import { SITE_CONFIG, buildMailtoUrl, buildWhatsAppUrl } from "@/lib/siteConfig";

const quickLinks = [
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
      </svg>
    ),
    title: "Submit Paper",
    desc: "Upload via .DOC/.DOCX Docs Form",
    href: "/submit",
    badge: "Open",
    external: false,
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
    title: "Watermark & Paper No.",
    desc: "Stamp published PDF with AIJMR no.",
    href: "/watermark",
    badge: "New",
    external: false,
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
      </svg>
    ),
    title: "Google Docs Form",
    desc: "Alternate document submission link",
    href: SITE_CONFIG.googleFormUrl,
    badge: "Form",
    external: true,
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
      </svg>
    ),
    title: "WhatsApp Corrections",
    desc: "Info & error reporting on WhatsApp",
    href: buildWhatsAppUrl(`Hello ${SITE_CONFIG.shortName}, I want to share journal info / corrections (गलतियाँ).`),
    badge: "Chat",
    external: true,
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
    title: "Email Editorial",
    desc: "Send updates & corrections via Email",
    href: buildMailtoUrl(
      `Journal Inquiry / Correction – ${SITE_CONFIG.shortName}`,
      `Hello ${SITE_CONFIG.shortName} Editorial Team,\n\nPaper ID / Number:\nDetails / Correction:\n`
    ),
    badge: null,
    external: true,
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
      </svg>
    ),
    title: "UGC Care",
    desc: "View our quality & ethics standards",
    href: "#about",
    badge: "Listed",
    external: false,
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
      </svg>
    ),
    title: "Publication Guidelines",
    desc: "Author instructions and formatting",
    href: "#procedure",
    badge: null,
    external: false,
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
      </svg>
    ),
    title: "Check Paper Status",
    desc: "Track live review & correction notes",
    href: "/status",
    badge: "Live",
    external: false,
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
    title: "Impact Factor",
    desc: "Journal metrics and rankings",
    href: "#about",
    badge: "7.82",
    external: false,
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l3.5-2 3.5 2 3.5-2 3.5 2z" />
      </svg>
    ),
    title: "Publication Charges",
    desc: "Transparent fee structure",
    href: "#charges",
    badge: SITE_CONFIG.indianFee,
    external: false,
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    title: "Admin Panel",
    desc: "Editor review, notify & publish",
    href: "/admin",
    badge: "Staff",
    external: false,
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
      </svg>
    ),
    title: "Archives",
    desc: "Browse live published papers",
    href: "/archives",
    badge: "PDF",
    external: false,
  },
];

export default function QuickLinks() {
  return (
    <section className="py-8" id="quick-links">
      <div className="mb-6">
        <h2 className="section-title text-2xl font-bold text-[#07214a]">Quick Links</h2>
        <p className="text-gray-500 text-sm mt-3">Everything you need for {SITE_CONFIG.shortName} submission &amp; publication</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {quickLinks.map((link, i) => {
          const cardContent = (
            <>
              {link.badge && (
                <span className="absolute top-2 right-2 bg-[#d49a1a] text-[#07214a] text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full">
                  {link.badge}
                </span>
              )}
              <div className="quick-link-icon w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-blue-50 border border-blue-100 text-[#0b3370] flex items-center justify-center transition-all duration-200 mt-1 sm:mt-0">
                {link.icon}
              </div>
              <div>
                <p className="font-semibold text-gray-800 text-xs sm:text-sm leading-tight group-hover:text-[#0b3370] transition-colors">
                  {link.title}
                </p>
                <p className="text-[11px] sm:text-xs text-gray-500 mt-1 leading-snug">{link.desc}</p>
              </div>
            </>
          );

          const className =
            "quick-link-card group relative bg-white border border-gray-200 rounded-xl p-3.5 sm:p-5 flex flex-col items-center text-center gap-2 sm:gap-3 cursor-pointer";

          if (link.external) {
            return (
              <a
                key={i}
                href={link.href}
                target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                rel={link.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                className={className}
              >
                {cardContent}
              </a>
            );
          }

          return (
            <Link key={i} href={link.href} className={className}>
              {cardContent}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
