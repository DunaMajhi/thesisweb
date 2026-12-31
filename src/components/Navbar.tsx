"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { SITE_CONFIG } from "@/lib/siteConfig";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Submit Paper", href: "/submit" },
    { label: "Track Status", href: "/status" },
    { label: "Archives", href: "/archives" },
    { label: "Watermark Tool", href: "/watermark" },
    { label: "Admin", href: "/admin" },
  ];

  return (
    <header
      className={`sticky top-0 z-50 bg-white border-b border-gray-100 transition-shadow duration-300 ${
        scrolled ? "shadow-lg" : "shadow-sm"
      }`}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-[72px] gap-2 sm:gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0 min-w-0">
            <div className="relative w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border border-[#d49a1a]/40 bg-white flex-shrink-0 shadow-sm">
              <Image
                src={SITE_CONFIG.logoPath}
                alt={`${SITE_CONFIG.shortName} Logo`}
                fill
                sizes="48px"
                className="object-contain"
                priority
              />
            </div>
            <div className="min-w-0">
              <span className="nav-logo-text font-serif font-black text-xl sm:text-2xl tracking-tight block leading-none">
                {SITE_CONFIG.shortName}
              </span>
              <p className="text-[10px] font-semibold text-[#0b3370]/80 leading-tight mt-0.5 sm:hidden whitespace-nowrap">
                Arvika Intl. Journal
              </p>
              <p className="text-[10px] font-semibold text-[#0b3370]/80 leading-tight mt-0.5 hidden sm:block truncate max-w-[260px]">
                {SITE_CONFIG.fullName}
              </p>
              <p className="text-[9px] text-[#b87e0c] font-medium leading-none hidden sm:block">
                {SITE_CONFIG.tagline}
              </p>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-3 py-2 text-sm font-semibold rounded-md transition-colors ${
                    isActive
                      ? "text-[#0b3370] bg-blue-50"
                      : "text-gray-700 hover:text-[#0b3370] hover:bg-blue-50/60"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* CTA */}
          <div className="flex items-center gap-2.5">
            <Link
              href="/submit"
              className="btn-primary hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-white text-sm font-semibold shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Submit Paper
            </Link>
            {/* Hamburger */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="lg:hidden p-2 rounded-md text-gray-600 hover:text-[#0b3370] hover:bg-blue-50 transition-colors"
              aria-label="Toggle menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {menuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="lg:hidden bg-white border-t border-gray-100 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`px-3 py-2.5 text-sm font-semibold rounded-md transition-colors ${
                  pathname === link.href
                    ? "text-[#0b3370] bg-blue-50"
                    : "text-gray-700 hover:text-[#0b3370] hover:bg-blue-50/70"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <Link
              href="/submit"
              className="btn-primary mt-2 text-center px-5 py-2.5 rounded-full text-white text-sm font-semibold"
              onClick={() => setMenuOpen(false)}
            >
              Submit Paper
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
