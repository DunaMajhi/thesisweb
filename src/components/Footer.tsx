import Image from "next/image";
import Link from "next/link";
import { SITE_CONFIG, buildMailtoUrl, buildWhatsAppUrl } from "@/lib/siteConfig";

const footerLinks = {
  useful: [
    { label: "Home", href: "/" },
    { label: "Submit Paper (Docs Form)", href: "/submit" },
    { label: "Track Paper Status", href: "/status" },
    { label: "Published Archives", href: "/archives" },
    { label: "Watermark & Paper No.", href: "/watermark" },
    { label: "Editorial Admin Panel", href: "/admin" },
    { label: "Publication Charges", href: "/#charges" },
  ],
  services: [
    { label: "Docs Form Submission", href: "/submit" },
    { label: "Google Form Submission", href: SITE_CONFIG.googleFormUrl, external: true },
    { label: "Post-Publish Watermarking", href: "/watermark" },
    { label: "Paper Number Generation", href: "/watermark" },
    {
      label: "Email Info & Corrections",
      href: buildMailtoUrl(
        `Journal Inquiry / Correction – ${SITE_CONFIG.shortName}`,
        `Hello ${SITE_CONFIG.shortName} Editorial Team,\n\n`
      ),
      external: true,
    },
    {
      label: "WhatsApp Support",
      href: buildWhatsAppUrl(`Hello ${SITE_CONFIG.shortName} Team, I have a query about a research paper.`),
      external: true,
    },
  ],
  downloads: [
    "Sample Paper Format (.DOCX)",
    "Copyright Transfer Form",
    "Author Declaration Form",
    "Correction Request Template",
    "Certificate Sample",
  ],
};

export default function Footer() {
  return (
    <footer id="contact" className="bg-[#0d1b33] text-blue-100/80">
      {/* Top accent line */}
      <div className="h-1 bg-gradient-to-r from-[#0b3370] via-[#d49a1a] to-[#2f8a4b]" />

      {/* Top section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand + Contact */}
          <div className="lg:col-span-1">
            {/* Logo */}
            <div className="flex items-center gap-3 mb-4">
              <div className="relative w-12 h-12 rounded-full overflow-hidden bg-white border-2 border-[#d49a1a] flex-shrink-0">
                <Image
                  src={SITE_CONFIG.logoPath}
                  alt={`${SITE_CONFIG.shortName} Logo`}
                  fill
                  sizes="48px"
                  className="object-contain"
                />
              </div>
              <div>
                <span className="text-white font-serif font-black text-2xl tracking-tight leading-none block">
                  {SITE_CONFIG.shortName}
                </span>
                <p className="text-[10px] text-[#f2be38] leading-tight mt-0.5">{SITE_CONFIG.tagline}</p>
              </div>
            </div>
            <p className="text-xs text-blue-100/70 leading-relaxed mb-5">
              {SITE_CONFIG.fullName} ({SITE_CONFIG.shortName}) is a peer-reviewed, multidisciplinary
              international journal advancing quality academic publishing.
            </p>

            {/* Contact Details */}
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <svg className="w-4 h-4 text-[#f2be38] flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <p className="text-xs text-blue-100/70 leading-relaxed">
                  {SITE_CONFIG.addressLine1}
                  <br />
                  {SITE_CONFIG.addressLine2}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <svg className="w-4 h-4 text-[#f2be38] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="text-xs text-blue-100/80 hover:text-[#f2be38] transition-colors break-all"
                  >
                    {SITE_CONFIG.email}
                  </a>
              </div>
              <div className="flex items-center gap-3">
                <svg className="w-4 h-4 text-[#25D366] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <a
                  href={buildWhatsAppUrl(`Hello ${SITE_CONFIG.shortName} Team, I need journal assistance.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-100/80 hover:text-[#25D366] transition-colors"
                >
                  {SITE_CONFIG.phoneDisplay} (WhatsApp)
                </a>
              </div>
            </div>
          </div>

          {/* Useful Links */}
          <div>
            <h4 className="text-white font-bold mb-4 pb-2 border-b border-blue-900/70 flex items-center gap-2">
              <span className="w-1 h-4 bg-[#d49a1a] rounded-full inline-block" />
              Useful Links
            </h4>
            <ul className="space-y-2">
              {footerLinks.useful.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-xs text-blue-100/70 hover:text-[#f2be38] flex items-center gap-1.5 transition-colors group"
                  >
                    <svg className="w-3 h-3 text-blue-400/50 group-hover:text-[#f2be38] transition-colors" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-white font-bold mb-4 pb-2 border-b border-blue-900/70 flex items-center gap-2">
              <span className="w-1 h-4 bg-[#2f8a4b] rounded-full inline-block" />
              Services
            </h4>
            <ul className="space-y-2">
              {footerLinks.services.map((link) => (
                <li key={link.label}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                      rel={link.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                      className="text-xs text-blue-100/70 hover:text-[#f2be38] flex items-center gap-1.5 transition-colors group"
                    >
                      <svg className="w-3 h-3 text-blue-400/50 group-hover:text-[#f2be38] transition-colors" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                      </svg>
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-xs text-blue-100/70 hover:text-[#f2be38] flex items-center gap-1.5 transition-colors group"
                    >
                      <svg className="w-3 h-3 text-blue-400/50 group-hover:text-[#f2be38] transition-colors" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                      </svg>
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Downloads */}
          <div>
            <h4 className="text-white font-bold mb-4 pb-2 border-b border-blue-900/70 flex items-center gap-2">
              <span className="w-1 h-4 bg-[#d49a1a] rounded-full inline-block" />
              Downloads
            </h4>
            <ul className="space-y-2">
              {footerLinks.downloads.map((label) => (
                <li key={label}>
                  <a
                    href={SITE_CONFIG.googleFormUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-100/70 hover:text-[#f2be38] flex items-center gap-1.5 transition-colors group"
                  >
                    <svg className="w-3.5 h-3.5 text-blue-400/50 group-hover:text-[#f2be38] transition-colors flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    {label}
                  </a>
                </li>
              ))}
            </ul>

            {/* Social links */}
            <div className="mt-6">
              <p className="text-xs text-blue-200/60 mb-3 uppercase tracking-wider font-semibold">Follow Us</p>
              <div className="flex gap-2">
                {["FB", "TW", "IN", "YT"].map((social) => (
                  <a
                    key={social}
                    href="#"
                    className="w-8 h-8 rounded-lg bg-[#162b4d] hover:bg-[#d49a1a] flex items-center justify-center text-xs font-bold text-blue-100 hover:text-[#07214a] transition-all"
                  >
                    {social}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-blue-900/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <p className="text-xs text-blue-200/60 text-center sm:text-left">
              © {SITE_CONFIG.year} {SITE_CONFIG.shortName} — {SITE_CONFIG.fullName}. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              <a href="#" className="text-xs text-blue-200/60 hover:text-[#f2be38] transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="text-xs text-blue-200/60 hover:text-[#f2be38] transition-colors">
                Terms of Use
              </a>
              <a href="#" className="text-xs text-blue-200/60 hover:text-[#f2be38] transition-colors">
                Ethics Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
