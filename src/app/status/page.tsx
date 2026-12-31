"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import UtilityBar from "@/components/UtilityBar";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import WhatsAppFAB from "@/components/WhatsAppFAB";
import { SITE_CONFIG, buildMailtoUrl, buildWhatsAppUrl } from "@/lib/siteConfig";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { STATUS_META, type PaperStatusPublic } from "@/lib/types";

const TRACK_STEPS = [
  { key: "submitted", label: "Submitted", shortLabel: "Submitted" },
  { key: "review", label: "Review / Correction", shortLabel: "Review" },
  { key: "accepted", label: "Accepted", shortLabel: "Accepted" },
  { key: "published", label: "Published", shortLabel: "Published" },
];

function StatusTrackerInner() {
  const searchParams = useSearchParams();
  const [queryId, setQueryId] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PaperStatusPublic | null>(null);
  const [searched, setSearched] = useState(false);

  const performLookup = async (idToFind: string) => {
    const trimmed = idToFind.trim();
    if (!trimmed) {
      setError("Please enter your Tracking ID or Publication Number (e.g. AIJMR-2026-0001).");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);
    setSearched(true);

    try {
      const supabase = getSupabaseClient();
      if (!supabase || !isSupabaseConfigured) {
        setError(
          "Database connection is not yet configured. Please add NEXT_PUBLIC_SUPABASE_ANON_KEY in your environment variables."
        );
        return;
      }

      const { data, error: rpcError } = await supabase.rpc("get_paper_status", {
        p_tracking_id: trimmed,
      });

      if (rpcError) {
        throw new Error(rpcError.message);
      }

      const row = Array.isArray(data) ? data[0] : data;
      if (!row) {
        setError(`No paper found for "${trimmed}". Please verify your Tracking ID or Publication Number.`);
      } else {
        setResult(row as PaperStatusPublic);
      }
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Could not fetch paper status. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const urlId = searchParams.get("id");
    if (urlId) {
      setQueryId(urlId);
      performLookup(urlId);
    }
  }, [searchParams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performLookup(queryId);
  };

  const meta = result ? STATUS_META[result.status] : null;

  return (
    <>
      <UtilityBar />
      <Navbar />

      {/* Banner */}
      <section className="bg-gradient-to-r from-[#07214a] via-[#0b3370] to-[#165a9d] text-white py-8 border-b border-[#d49a1a]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-xs text-blue-200 mb-2">
            <Link href="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#f2be38] font-semibold">Track Paper Status</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Check Paper Status &amp; Editorial Corrections
          </h1>
          <p className="text-sm text-blue-100 mt-1">
            Enter your {SITE_CONFIG.shortName} Tracking ID or Publication Number to check live review progress, correction notes (गलतियाँ), and download your published PDF.
          </p>
        </div>
      </section>

      <main className="bg-[#f4f6f9] min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-[1fr_320px] lg:gap-8 items-start">
            {/* LEFT CONTENT */}
            <div className="min-w-0 space-y-6">
              {/* Lookup Card */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                <h2 className="font-bold text-[#07214a] text-lg mb-1">Track Your Submission</h2>
                <p className="text-xs text-gray-500 mb-4">
                  Example Tracking ID: <span className="font-mono font-semibold text-[#0b3370]">AIJMR-{SITE_CONFIG.year}-0001</span>
                </p>

                <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={queryId}
                    onChange={(e) => setQueryId(e.target.value)}
                    placeholder="Enter Tracking ID or Publication Number…"
                    className="flex-1 px-4 py-3 border border-gray-200 rounded-xl text-sm font-mono focus:outline-none focus:border-[#0b3370] focus:ring-1 focus:ring-[#0b3370]"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary px-7 py-3 rounded-xl text-white text-sm font-bold shadow-sm disabled:opacity-60 cursor-pointer whitespace-nowrap"
                  >
                    {loading ? "Checking…" : "Check Status"}
                  </button>
                </form>

                {!isSupabaseConfigured && (
                  <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
                    <strong>Setup Pending:</strong> Add <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code className="font-mono">.env.local</code> / Vercel Environment Variables and run <code className="font-mono">supabase/schema.sql</code> to enable live status lookup.
                  </div>
                )}

                {error && (
                  <div className="mt-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                    {error}
                  </div>
                )}
              </div>

              {/* Result Card */}
              {result && meta && (
                <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
                  <div className="bg-gradient-to-r from-[#07214a] to-[#0b3370] px-6 py-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-blue-200 font-semibold">
                        Tracking ID
                      </p>
                      <p className="text-lg font-mono font-black text-white">{result.tracking_id}</p>
                    </div>
                    <span className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${meta.colorClass}`}>
                      {meta.label}
                    </span>
                  </div>

                  <div className="p-6 space-y-6">
                    {/* Title & Meta */}
                    <div>
                      <h3 className="text-lg font-bold text-[#07214a] leading-snug">{result.title}</h3>
                      <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-600">
                        <span className="px-2.5 py-1 rounded-full bg-gray-100 font-medium">
                          Author: {result.primary_author_name}
                        </span>
                        {result.primary_institution && (
                          <span className="px-2.5 py-1 rounded-full bg-gray-100 font-medium">
                            {result.primary_institution}
                          </span>
                        )}
                        <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#0b3370] font-medium">
                          {result.research_area}
                        </span>
                        {result.publication_number && (
                          <span className="px-2.5 py-1 rounded-full bg-amber-50 border border-[#d49a1a]/40 text-[#07214a] font-mono font-bold">
                            Pub No: {result.publication_number}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Progress Steps */}
                    {result.status !== "rejected" && (
                      <div className="pt-2">
                        <div className="grid grid-cols-4 gap-2">
                          {TRACK_STEPS.map((step, i) => {
                            const done = i <= meta.stepIndex;
                            return (
                              <div key={step.key} className="text-center">
                                <div
                                  className={`h-2 rounded-full mb-2 transition-colors ${
                                    done
                                      ? "bg-gradient-to-r from-[#0b3370] to-[#d49a1a]"
                                      : "bg-gray-200"
                                  }`}
                                />
                                <p
                                  className={`text-[10px] sm:text-[11px] font-bold leading-tight ${
                                    done ? "text-[#0b3370]" : "text-gray-400"
                                  }`}
                                >
                                  <span className="sm:hidden">{step.shortLabel}</span>
                                  <span className="hidden sm:inline">{step.label}</span>
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Status Description */}
                    <div className="bg-[#f8fafc] border border-gray-200 rounded-xl p-4 text-sm text-gray-700">
                      {meta.desc}
                    </div>

                    {/* Correction / Editorial Note Box */}
                    {result.correction_note && (
                      <div
                        className={`rounded-xl p-5 border-l-4 ${
                          result.status === "revision_needed"
                            ? "bg-amber-50 border-[#d49a1a]"
                            : "bg-blue-50/70 border-[#0b3370]"
                        }`}
                      >
                        <p className="text-xs font-bold uppercase tracking-wider text-[#07214a] mb-1.5">
                          Editorial Feedback / Correction Note (गलतियाँ / निर्देश)
                        </p>
                        <p className="text-sm text-gray-800 whitespace-pre-line leading-relaxed">
                          {result.correction_note}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-4">
                          <a
                            href={buildWhatsAppUrl(
                              `Hello ${SITE_CONFIG.shortName} Editorial Team,\nRegarding Paper ID: ${result.tracking_id}\nStatus: ${meta.label}\nI am replying to the correction / review note.`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2f8a4b] text-white text-xs font-semibold hover:bg-[#236d3a]"
                          >
                            Reply on WhatsApp
                          </a>
                          <a
                            href={buildMailtoUrl(
                              `Correction / Reply for [${result.tracking_id}] – ${SITE_CONFIG.shortName}`,
                              `Hello ${SITE_CONFIG.shortName} Editorial Team,\n\nPaper ID: ${result.tracking_id}\nTitle: ${result.title}\n\nPlease find my updated manuscript / reply:\n`
                            )}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0b3370] text-white text-xs font-semibold hover:bg-[#07214a]"
                          >
                            Reply via Email
                          </a>
                        </div>
                      </div>
                    )}

                    {/* Published Downloads */}
                    {result.status === "published" && (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="font-bold text-emerald-900 text-sm">
                              Paper Published ({result.volume}, {result.issue})
                            </p>
                            <p className="text-xs text-emerald-700">
                              Published Date: {result.published_date || "—"} • Official Watermarked Copy Available
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-3">
                          {result.published_pdf_url && (
                            <a
                              href={result.published_pdf_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-primary inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-white text-xs font-bold"
                            >
                              Download Watermarked Paper PDF
                            </a>
                          )}
                          {result.certificate_pdf_url && (
                            <a
                              href={result.certificate_pdf_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-accent inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-[#07214a] text-xs font-bold"
                            >
                              Download Publication Certificate
                            </a>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Timestamps */}
                    <div className="flex flex-wrap justify-between gap-2 pt-3 border-t border-gray-100 text-[11px] text-gray-400">
                      <span>Submitted: {new Date(result.created_at).toLocaleString()}</span>
                      <span>Last Updated: {new Date(result.updated_at).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              )}

              {!searched && (
                <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                  <h3 className="font-bold text-[#07214a] text-sm mb-3">How Tracking Works</h3>
                  <ol className="space-y-2 text-xs text-gray-600 list-decimal list-inside leading-relaxed">
                    <li>When you submit a paper on <Link href="/submit" className="text-[#0b3370] font-semibold underline">/submit</Link>, you receive a unique Tracking ID (like <span className="font-mono">AIJMR-2026-0001</span>).</li>
                    <li>Our editorial team reviews your `.doc/.docx` paper and updates the status in the Admin Portal.</li>
                    <li>If any <strong>corrections (गलतियाँ)</strong> are needed, they appear right here AND we notify you on <strong>Email / WhatsApp</strong>.</li>
                    <li>Once published, you can download your <strong>watermarked PDF</strong> with the final <strong>Publication Number</strong> and <strong>Certificate</strong>.</li>
                  </ol>
                </div>
              )}
            </div>

            {/* RIGHT SIDEBAR */}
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

export default function StatusPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f4f6f9] text-[#0b3370] font-semibold">
          Loading Paper Status Tracker…
        </div>
      }
    >
      <StatusTrackerInner />
    </Suspense>
  );
}
