"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import UtilityBar from "@/components/UtilityBar";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import WhatsAppFAB from "@/components/WhatsAppFAB";
import { SITE_CONFIG } from "@/lib/siteConfig";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type { PaperRecord } from "@/lib/types";

function ArchivesInner() {
  const searchParams = useSearchParams();
  const [papers, setPapers] = useState<PaperRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [volumeFilter, setVolumeFilter] = useState("all");

  useEffect(() => {
    const q = searchParams.get("q");
    const vol = searchParams.get("volume");
    if (q) setSearchTerm(q);
    if (vol) setVolumeFilter(vol);
  }, [searchParams]);

  useEffect(() => {
    const fetchPublished = async () => {
      setLoading(true);
      setError(null);
      try {
        const supabase = getSupabaseClient();
        if (!supabase || !isSupabaseConfigured) {
          setPapers([]);
          return;
        }

        const { data, error: queryErr } = await supabase
          .from("papers")
          .select("*")
          .eq("status", "published")
          .order("published_date", { ascending: false, nullsFirst: false })
          .order("created_at", { ascending: false });

        if (queryErr) throw new Error(queryErr.message);
        setPapers((data || []) as PaperRecord[]);
      } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : "Failed to load published archive.");
      } finally {
        setLoading(false);
      }
    };

    fetchPublished();
  }, []);

  const volumes = Array.from(
    new Set(papers.map((p) => p.volume).filter(Boolean) as string[])
  );

  const filtered = papers.filter((p) => {
    const matchesVol = volumeFilter === "all" || p.volume === volumeFilter;
    const term = searchTerm.trim().toLowerCase();
    const matchesTerm =
      !term ||
      p.title.toLowerCase().includes(term) ||
      p.primary_author_name.toLowerCase().includes(term) ||
      p.keywords.toLowerCase().includes(term) ||
      (p.publication_number || "").toLowerCase().includes(term) ||
      p.tracking_id.toLowerCase().includes(term);
    return matchesVol && matchesTerm;
  });

  return (
    <>
      <UtilityBar />
      <Navbar />

      <section className="bg-gradient-to-r from-[#07214a] via-[#0b3370] to-[#165a9d] text-white py-8 border-b border-[#d49a1a]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs text-blue-200 mb-2">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <span>/</span>
            <span className="text-[#f2be38] font-semibold">Archives</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Published Research Papers Archive
          </h1>
          <p className="text-sm text-blue-100 mt-1">
            Browse and download official watermarked PDFs &amp; publication certificates from {SITE_CONFIG.shortName}.
          </p>
        </div>
      </section>

      <main className="bg-[#f4f6f9] min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-[1fr_320px] lg:gap-8 items-start">
            <div className="min-w-0 space-y-6">
              {/* Filter Bar */}
              <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by title, author, keyword, or publication no.…"
                  className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#0b3370]"
                />
                <select
                  value={volumeFilter}
                  onChange={(e) => setVolumeFilter(e.target.value)}
                  className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700 bg-white focus:outline-none focus:border-[#0b3370]"
                >
                  <option value="all">All Volumes</option>
                  {volumes.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              {!isSupabaseConfigured && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-800">
                  <strong>Database Setup Pending:</strong> Add <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to connect the live published archive.
                </div>
              )}

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                  {error}
                </div>
              )}

              {loading ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center text-sm text-gray-500">
                  Loading published papers…
                </div>
              ) : filtered.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-200 p-10 text-center space-y-3">
                  <p className="text-base font-bold text-[#07214a]">
                    {papers.length === 0
                      ? "No published papers in the archive yet."
                      : "No published papers match your search."}
                  </p>
                  <p className="text-xs text-gray-500 max-w-md mx-auto">
                    Papers published by the editorial desk via <Link href="/admin" className="text-[#0b3370] font-semibold underline">/admin</Link> automatically appear here with their watermarked PDF and unique publication number.
                  </p>
                  <Link
                    href="/submit"
                    className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-white text-xs font-semibold"
                  >
                    Submit Your Paper
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-xs font-semibold text-gray-500">
                    Showing {filtered.length} published paper{filtered.length > 1 ? "s" : ""}
                  </p>
                  {filtered.map((paper) => (
                    <article
                      key={paper.id}
                      className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="px-2.5 py-1 rounded-full bg-[#0b3370] text-white text-[11px] font-mono font-bold">
                          {paper.publication_number || paper.tracking_id}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-[#d49a1a]/40 text-[#07214a] text-[11px] font-semibold">
                          {paper.volume || SITE_CONFIG.volume}, {paper.issue || SITE_CONFIG.issue}
                        </span>
                        <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#0b3370] text-[11px] font-medium">
                          {paper.research_area}
                        </span>
                        {paper.published_date && (
                          <span className="ml-auto text-[11px] text-gray-400">
                            Published: {paper.published_date}
                          </span>
                        )}
                      </div>

                      <h2 className="text-lg font-bold text-[#07214a] leading-snug mb-1.5">
                        {paper.title}
                      </h2>
                      <p className="text-xs text-gray-600 font-medium mb-3">
                        Authors:{" "}
                        {Array.isArray(paper.authors) && paper.authors.length > 0
                          ? paper.authors.map((a) => a.name).filter(Boolean).join(", ")
                          : paper.primary_author_name}
                        {paper.primary_institution ? ` — ${paper.primary_institution}` : ""}
                      </p>

                      <p className="text-xs text-gray-600 leading-relaxed line-clamp-3 mb-4">
                        {paper.abstract}
                      </p>

                      <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-gray-100">
                        {paper.published_pdf_url && (
                          <a
                            href={paper.published_pdf_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-white text-xs font-semibold"
                          >
                            Download Watermarked PDF
                          </a>
                        )}
                        {paper.certificate_pdf_url && (
                          <a
                            href={paper.certificate_pdf_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-accent inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[#07214a] text-xs font-bold"
                          >
                            View Certificate
                          </a>
                        )}
                        <span className="text-[11px] text-gray-400 ml-auto">
                          Keywords: {paper.keywords}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-8 lg:mt-0">
              <div className="lg:sticky lg:top-24">
                <Sidebar />
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
      <WhatsAppFAB />
    </>
  );
}

export default function ArchivesPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f4f6f9] text-[#0b3370] font-semibold">
          Loading Archives…
        </div>
      }
    >
      <ArchivesInner />
    </Suspense>
  );
}
