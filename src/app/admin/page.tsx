"use client";

import { useEffect, useState, useCallback, useId } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import { SITE_CONFIG } from "@/lib/siteConfig";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import { STATUS_META, type PaperRecord, type PaperStatus } from "@/lib/types";
import {
  generatePublicationNumber,
  stampWatermarkOnPdf,
  generateCertificatePdf,
} from "@/lib/pdfWatermark";

function formatWhatsAppDigits(rawPhone: string): string {
  return rawPhone.replace(/[^0-9]/g, "");
}

export default function AdminDashboardPage() {
  const publishPdfInputId = useId();
  const [session, setSession] = useState<Session | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Login form
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Papers data
  const [papers, setPapers] = useState<PaperRecord[]>([]);
  const [loadingPapers, setLoadingPapers] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | PaperStatus>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [globalSuccess, setGlobalSuccess] = useState<string | null>(null);

  // Selected paper for review / publish modal
  const [selected, setSelected] = useState<PaperRecord | null>(null);
  const [editStatus, setEditStatus] = useState<PaperStatus>("submitted");
  const [editCorrectionNote, setEditCorrectionNote] = useState("");
  const [editPubNumber, setEditPubNumber] = useState("");
  const [editVolume, setEditVolume] = useState<string>(SITE_CONFIG.volume);
  const [editIssue, setEditIssue] = useState<string>(SITE_CONFIG.issue);
  const [editPublishDate, setEditPublishDate] = useState<string>(
    () => new Date().toISOString().split("T")[0]
  );
  const [finalPdfFile, setFinalPdfFile] = useState<File | null>(null);
  const [watermarkText, setWatermarkText] = useState(`${SITE_CONFIG.shortName} • PUBLISHED`);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  const loadPapers = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (!supabase) return;
    setLoadingPapers(true);
    setGlobalError(null);
    try {
      const { data, error } = await supabase
        .from("papers")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw new Error(error.message);
      setPapers((data || []) as PaperRecord[]);
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "Failed to load submissions.");
    } finally {
      setLoadingPapers(false);
    }
  }, []);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setAuthChecking(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthChecking(false);
      if (data.session) {
        loadPapers();
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        loadPapers();
      } else {
        setPapers([]);
      }
    });

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [loadPapers]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = getSupabaseClient();
    if (!supabase) return;
    setLoginLoading(true);
    setLoginError(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (error) throw new Error(error.message);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : "Invalid login credentials.");
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSelected(null);
  };

  const openPaper = (paper: PaperRecord) => {
    setSelected(paper);
    setEditStatus(paper.status);
    setEditCorrectionNote(paper.correction_note || "");
    setEditPubNumber(
      paper.publication_number ||
        generatePublicationNumber(
          SITE_CONFIG.year,
          paper.volume || SITE_CONFIG.volume,
          paper.issue || SITE_CONFIG.issue
        )
    );
    setEditVolume(paper.volume || SITE_CONFIG.volume);
    setEditIssue(paper.issue || SITE_CONFIG.issue);
    setEditPublishDate(paper.published_date || new Date().toISOString().split("T")[0]);
    setFinalPdfFile(null);
    setActionError(null);
    setActionSuccess(null);
    if (typeof window !== "undefined" && window.innerWidth < 1024) {
      setTimeout(() => {
        document.getElementById("admin-detail-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  };

  const handleDownloadManuscript = async (paper: PaperRecord) => {
    if (!paper.manuscript_path) {
      setActionError("No manuscript file path attached to this submission.");
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;
    try {
      const { data, error } = await supabase.storage
        .from("manuscripts")
        .createSignedUrl(paper.manuscript_path, 300);
      if (error || !data?.signedUrl) {
        throw new Error(error?.message || "Could not generate download link.");
      }
      window.open(data.signedUrl, "_blank", "noopener,noreferrer");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Download failed.");
    }
  };

  const handleSaveReview = async () => {
    if (!selected) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    setSaving(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      const { data, error } = await supabase
        .from("papers")
        .update({
          status: editStatus,
          correction_note: editCorrectionNote.trim() || null,
          volume: editVolume.trim() || SITE_CONFIG.volume,
          issue: editIssue.trim() || SITE_CONFIG.issue,
        })
        .eq("id", selected.id)
        .select("*")
        .single();

      if (error) throw new Error(error.message);
      const updated = data as PaperRecord;
      setSelected(updated);
      setPapers((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setActionSuccess(
        `Saved! Status is now "${STATUS_META[updated.status].label}". Use the WhatsApp or Email buttons below to notify the author.`
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleWatermarkAndPublish = async () => {
    if (!selected) return;
    if (!finalPdfFile) {
      setActionError("Please select the final PDF (.pdf) file to stamp watermark and publish.");
      return;
    }
    if (!editPubNumber.trim()) {
      setActionError("Please enter or generate a unique Publication Number.");
      return;
    }
    const supabase = getSupabaseClient();
    if (!supabase) return;

    setPublishing(true);
    setActionError(null);
    setActionSuccess(null);

    try {
      const pubNo = editPubNumber.trim();
      const safeId = pubNo.replace(/[^a-zA-Z0-9_-]/g, "_");
      const rawBytes = await finalPdfFile.arrayBuffer();

      // 1. Stamp AIJMR watermark + publication number on every page
      const { bytes: watermarkedBytes } = await stampWatermarkOnPdf(rawBytes, {
        paperNumber: pubNo,
        volume: editVolume.trim() || SITE_CONFIG.volume,
        issue: editIssue.trim() || SITE_CONFIG.issue,
        publishDate: editPublishDate,
        watermarkText,
        opacity: 0.14,
        includeLogoWatermark: true,
        includeDiagonalText: true,
      });

      // 2. Generate official Publication Certificate PDF
      const certBytes = await generateCertificatePdf({
        paperNumber: pubNo,
        paperTitle: selected.title,
        authorName: selected.primary_author_name,
        institution: selected.primary_institution || undefined,
        volume: editVolume.trim() || SITE_CONFIG.volume,
        issue: editIssue.trim() || SITE_CONFIG.issue,
        publishDate: editPublishDate,
      });

      // 3. Upload watermarked PDF to public `published-papers` bucket
      const pdfPath = `${safeId}/${safeId}_published.pdf`;
      const { error: pdfUpErr } = await supabase.storage
        .from("published-papers")
        .upload(pdfPath, watermarkedBytes, {
          contentType: "application/pdf",
          upsert: true,
        });
      if (pdfUpErr) throw new Error(`Published PDF upload failed: ${pdfUpErr.message}`);

      const { data: pdfUrlData } = supabase.storage
        .from("published-papers")
        .getPublicUrl(pdfPath);

      // 4. Upload certificate PDF
      const certPath = `${safeId}/${safeId}_certificate.pdf`;
      const { error: certUpErr } = await supabase.storage
        .from("published-papers")
        .upload(certPath, certBytes, {
          contentType: "application/pdf",
          upsert: true,
        });
      if (certUpErr) throw new Error(`Certificate upload failed: ${certUpErr.message}`);

      const { data: certUrlData } = supabase.storage
        .from("published-papers")
        .getPublicUrl(certPath);

      // 5. Update DB row to published!
      const { data, error: dbErr } = await supabase
        .from("papers")
        .update({
          status: "published",
          publication_number: pubNo,
          volume: editVolume.trim() || SITE_CONFIG.volume,
          issue: editIssue.trim() || SITE_CONFIG.issue,
          published_date: editPublishDate,
          published_pdf_path: pdfPath,
          published_pdf_url: pdfUrlData.publicUrl,
          certificate_pdf_path: certPath,
          certificate_pdf_url: certUrlData.publicUrl,
          correction_note: editCorrectionNote.trim() || null,
        })
        .eq("id", selected.id)
        .select("*")
        .single();

      if (dbErr) throw new Error(`Database update failed: ${dbErr.message}`);

      const updated = data as PaperRecord;
      setSelected(updated);
      setEditStatus("published");
      setPapers((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setFinalPdfFile(null);
      setActionSuccess(
        `Published Live! Watermarked PDF & Certificate are now available in /archives and /status under Publication No. ${pubNo}.`
      );
      setGlobalSuccess(`Paper ${pubNo} published successfully.`);
    } catch (err) {
      console.error(err);
      setActionError(err instanceof Error ? err.message : "Publishing failed.");
    } finally {
      setPublishing(false);
    }
  };

  const handleDeletePaper = async (paper: PaperRecord) => {
    if (!confirm(`Delete submission ${paper.tracking_id} permanently?`)) return;
    const supabase = getSupabaseClient();
    if (!supabase) return;
    try {
      const { error } = await supabase.from("papers").delete().eq("id", paper.id);
      if (error) throw new Error(error.message);
      setPapers((prev) => prev.filter((p) => p.id !== paper.id));
      if (selected?.id === paper.id) setSelected(null);
      setGlobalSuccess(`Deleted ${paper.tracking_id}.`);
    } catch (err) {
      setGlobalError(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const buildAuthorNotifyMessage = (paper: PaperRecord) => {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "https://aijmr.org";
    const statusLabel = STATUS_META[editStatus].label;
    return [
      `Dear ${paper.primary_author_name},`,
      `Update from ${SITE_CONFIG.shortName} (${SITE_CONFIG.fullName}):`,
      ``,
      `Tracking ID: ${paper.tracking_id}`,
      paper.publication_number ? `Publication Number: ${paper.publication_number}` : "",
      `Paper Title: ${paper.title}`,
      `Current Status: ${statusLabel}`,
      editCorrectionNote.trim()
        ? `\nEditorial Note / Corrections (गलतियाँ):\n${editCorrectionNote.trim()}`
        : "",
      `\nTrack Live Status: ${origin}/status?id=${encodeURIComponent(paper.tracking_id)}`,
      paper.published_pdf_url ? `Published Watermarked PDF: ${paper.published_pdf_url}` : "",
      paper.certificate_pdf_url ? `Certificate PDF: ${paper.certificate_pdf_url}` : "",
      ``,
      `Regards,\n${SITE_CONFIG.shortName} Editorial Desk`,
    ]
      .filter((line) => line !== "")
      .join("\n");
  };

  // Filtered list
  const filteredPapers = papers.filter((p) => {
    const matchStatus = statusFilter === "all" || p.status === statusFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchSearch =
      !q ||
      p.tracking_id.toLowerCase().includes(q) ||
      p.title.toLowerCase().includes(q) ||
      p.primary_author_name.toLowerCase().includes(q) ||
      p.primary_author_email.toLowerCase().includes(q) ||
      (p.publication_number || "").toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const counts = {
    total: papers.length,
    submitted: papers.filter((p) => p.status === "submitted").length,
    under_review: papers.filter((p) => p.status === "under_review").length,
    revision_needed: papers.filter((p) => p.status === "revision_needed").length,
    accepted: papers.filter((p) => p.status === "accepted").length,
    published: papers.filter((p) => p.status === "published").length,
  };

  // ── NOT CONFIGURED SCREEN ──
  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen bg-[#f4f6f9] flex items-center justify-center p-4">
        <div className="bg-white max-w-lg w-full rounded-2xl border border-gray-200 shadow-lg p-8 text-center space-y-4">
          <div className="relative w-16 h-16 mx-auto rounded-full overflow-hidden border-2 border-[#d49a1a]">
            <Image src={SITE_CONFIG.logoPath} alt={SITE_CONFIG.shortName} fill sizes="64px" className="object-contain" />
          </div>
          <h1 className="text-2xl font-black text-[#07214a]">
            Supabase Setup Required for Admin Panel
          </h1>
          <p className="text-sm text-gray-600 leading-relaxed">
            Your Supabase project URL is already set. Just add your <strong>Anon Public Key</strong> to enable the live two-side database, file uploads, status tracking, and Admin login:
          </p>
          <div className="text-left bg-[#0d1b33] text-blue-100 rounded-xl p-4 text-xs font-mono space-y-1.5 overflow-x-auto">
            <p>NEXT_PUBLIC_SUPABASE_URL=https://ucpxcbxxozorsckylujk.supabase.co</p>
            <p>NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key</p>
          </div>
          <p className="text-xs text-gray-500">
            Also run <code className="font-mono font-semibold">supabase/schema.sql</code> in Supabase SQL Editor and create your Admin user in <strong>Authentication → Users</strong>.
          </p>
          <Link href="/" className="btn-primary inline-flex px-6 py-2.5 rounded-full text-white text-sm font-semibold">
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#f4f6f9] flex items-center justify-center text-[#0b3370] font-semibold">
        Checking admin session…
      </div>
    );
  }

  // ── LOGIN SCREEN ──
  if (!session) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#07214a] via-[#0b3370] to-[#165a9d] flex items-center justify-center p-4">
        <div className="bg-white max-w-md w-full rounded-2xl shadow-2xl p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="relative w-16 h-16 mx-auto rounded-full overflow-hidden border-2 border-[#d49a1a] shadow-sm">
              <Image src={SITE_CONFIG.logoPath} alt={SITE_CONFIG.shortName} fill sizes="64px" className="object-contain" />
            </div>
            <h1 className="text-2xl font-black text-[#07214a]">
              {SITE_CONFIG.shortName} Admin Panel
            </h1>
            <p className="text-xs text-gray-500">
              Editorial Review, Corrections, Watermarking &amp; Publishing Portal
            </p>
          </div>

          {loginError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-2.5 rounded-xl text-xs font-medium">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="editor@aijmr.org"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#0b3370]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#0b3370]"
              />
            </div>
            <button
              type="submit"
              disabled={loginLoading}
              className="btn-primary w-full py-3 rounded-xl text-white font-bold text-sm cursor-pointer disabled:opacity-60"
            >
              {loginLoading ? "Signing In…" : "Sign In to Editorial Dashboard"}
            </button>
          </form>

          <div className="text-center pt-2 border-t border-gray-100">
            <Link href="/" className="text-xs font-semibold text-[#0b3370] hover:underline">
              ← Return to Public Journal Site
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── AUTHENTICATED ADMIN DASHBOARD ──
  return (
    <div className="min-h-screen bg-[#f4f6f9]">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-[#07214a] text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative w-10 h-10 rounded-full overflow-hidden bg-white border border-[#d49a1a] flex-shrink-0">
              <Image src={SITE_CONFIG.logoPath} alt={SITE_CONFIG.shortName} fill sizes="40px" className="object-contain" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm sm:text-base leading-tight truncate">
                {SITE_CONFIG.shortName} Editorial Admin
              </p>
              <p className="text-[11px] text-blue-200 truncate">{session.user.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            <Link href="/archives" className="hidden sm:inline-flex px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold">
              Archives
            </Link>
            <Link href="/status" className="hidden sm:inline-flex px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold">
              Status Page
            </Link>
            <button
              onClick={loadPapers}
              className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#d49a1a] hover:bg-[#e8b42a] text-[#07214a] text-[11px] sm:text-xs font-bold cursor-pointer"
            >
              Refresh
            </button>
            <button
              onClick={handleLogout}
              className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-red-600/80 hover:bg-red-600 text-white text-[11px] sm:text-xs font-semibold cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {globalError && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
            {globalError}
          </div>
        )}
        {globalSuccess && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm font-medium">
            {globalSuccess}
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: "Total", value: counts.total, color: "text-[#07214a]" },
            { label: "Submitted", value: counts.submitted, color: "text-[#0b3370]" },
            { label: "Under Review", value: counts.under_review, color: "text-indigo-700" },
            { label: "Correction Needed", value: counts.revision_needed, color: "text-amber-700" },
            { label: "Accepted", value: counts.accepted, color: "text-emerald-700" },
            { label: "Published", value: counts.published, color: "text-green-700" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
              <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wide">
                {stat.label}
              </p>
              <p className={`text-2xl font-black mt-1 ${stat.color}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                "all",
                "submitted",
                "under_review",
                "revision_needed",
                "accepted",
                "published",
                "rejected",
              ] as const
            ).map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                  statusFilter === st
                    ? "bg-[#0b3370] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-blue-50 hover:text-[#0b3370]"
                }`}
              >
                {st === "all" ? "All" : STATUS_META[st].label}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search ID, title, author, email…"
            className="w-full lg:w-72 px-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-[#0b3370]"
          />
        </div>

        {/* Two-column Workspace */}
        <div className="grid lg:grid-cols-[1fr_440px] gap-6 items-start">
          {/* Submissions List */}
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-5 py-3.5 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-[#07214a] text-sm">
                Submissions ({filteredPapers.length})
              </h2>
            </div>

            {loadingPapers ? (
              <div className="p-8 text-center text-sm text-gray-500">Loading papers…</div>
            ) : filteredPapers.length === 0 ? (
              <div className="p-8 text-center text-sm text-gray-500">
                No papers found for this filter.
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredPapers.map((paper) => {
                  const meta = STATUS_META[paper.status];
                  const isActive = selected?.id === paper.id;
                  return (
                    <div
                      key={paper.id}
                      onClick={() => openPaper(paper)}
                      className={`p-4 cursor-pointer transition-colors ${
                        isActive ? "bg-blue-50/70" : "hover:bg-gray-50"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-black text-[#0b3370]">
                            {paper.tracking_id}
                          </span>
                          {paper.publication_number && (
                            <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-amber-50 border border-[#d49a1a]/40 text-[#07214a]">
                              {paper.publication_number}
                            </span>
                          )}
                        </div>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${meta.colorClass}`}>
                          {meta.label}
                        </span>
                      </div>
                      <p className="font-semibold text-gray-900 text-sm line-clamp-2">
                        {paper.title}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                        <span>{paper.primary_author_name}</span>
                        <span>• {paper.primary_author_email}</span>
                        <span>• {new Date(paper.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Panel: Review / Notify / Watermark & Publish */}
          <div id="admin-detail-panel" className="lg:sticky lg:top-20">
            {!selected ? (
              <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
                Select any submission from the list to review, download `.doc/.docx`, send corrections via WhatsApp/Email, or watermark &amp; publish.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-200 shadow-md overflow-hidden">
                <div className="bg-[#0b3370] text-white px-5 py-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-xs text-[#f2be38] font-bold">
                      {selected.tracking_id}
                    </p>
                    <h3 className="font-bold text-sm truncate">{selected.title}</h3>
                  </div>
                  <button
                    onClick={() => handleDeletePaper(selected)}
                    className="text-[11px] px-2.5 py-1 rounded bg-red-500/30 hover:bg-red-500 text-white cursor-pointer flex-shrink-0"
                    title="Delete submission"
                  >
                    Delete
                  </button>
                </div>

                <div className="p-4 sm:p-5 space-y-5 lg:max-h-[calc(100vh-150px)] lg:overflow-y-auto">
                  {actionError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-3 py-2.5 rounded-xl text-xs">
                      {actionError}
                    </div>
                  )}
                  {actionSuccess && (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2.5 rounded-xl text-xs font-medium">
                      {actionSuccess}
                    </div>
                  )}

                  {/* Author & File Details */}
                  <div className="space-y-2 text-xs text-gray-700">
                    <p><strong>Author:</strong> {selected.primary_author_name} ({selected.author_category})</p>
                    <p><strong>Email:</strong> {selected.primary_author_email}</p>
                    <p><strong>WhatsApp/Phone:</strong> {selected.primary_author_phone}</p>
                    {selected.primary_institution && (
                      <p><strong>Institution:</strong> {selected.primary_institution}</p>
                    )}
                    <p><strong>Area:</strong> {selected.research_area} ({selected.research_type})</p>
                    <p><strong>Preferred Notify:</strong> <span className="uppercase font-bold text-[#0b3370]">{selected.notify_via}</span></p>
                    <p><strong>Address:</strong> {selected.address_line1}{selected.address_line2 ? `, ${selected.address_line2}` : ""}, {selected.city}, {selected.state}, {selected.country} - {selected.postal_code}</p>
                    {selected.editor_message && (
                      <div className="bg-gray-50 border border-gray-200 rounded-lg p-2.5">
                        <strong>Author Message:</strong> {selected.editor_message}
                      </div>
                    )}
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-2.5 max-h-28 overflow-y-auto">
                      <strong>Abstract:</strong> {selected.abstract}
                    </div>

                    {selected.manuscript_path && (
                      <button
                        type="button"
                        onClick={() => handleDownloadManuscript(selected)}
                        className="w-full py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#0b3370] font-bold text-xs cursor-pointer"
                      >
                        Download Submitted Manuscript ({selected.manuscript_filename || "DOC/DOCX"})
                      </button>
                    )}
                  </div>

                  {/* Review Status & Corrections */}
                  <div className="pt-4 border-t border-gray-100 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#07214a]">
                      1. Review Status &amp; Corrections (गलतियाँ)
                    </h4>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as PaperStatus)}
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs font-semibold bg-white focus:outline-none focus:border-[#0b3370]"
                    >
                      <option value="submitted">Submitted</option>
                      <option value="under_review">Under Review</option>
                      <option value="revision_needed">Correction Needed (गलतियाँ)</option>
                      <option value="accepted">Accepted</option>
                      <option value="published">Published</option>
                      <option value="rejected">Rejected</option>
                    </select>
                    <textarea
                      rows={3}
                      value={editCorrectionNote}
                      onChange={(e) => setEditCorrectionNote(e.target.value)}
                      placeholder="Write review feedback or correction instructions (गलतियाँ) for the author…"
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs focus:outline-none focus:border-[#0b3370]"
                    />
                    <button
                      type="button"
                      disabled={saving}
                      onClick={handleSaveReview}
                      className="btn-primary w-full py-2.5 rounded-xl text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                    >
                      {saving ? "Saving…" : "Save Status & Correction Note"}
                    </button>

                    {/* One-click Notify Author */}
                    <div className="grid grid-cols-2 gap-2">
                      <a
                        href={`https://wa.me/${formatWhatsAppDigits(selected.primary_author_phone)}?text=${encodeURIComponent(buildAuthorNotifyMessage(selected))}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 rounded-xl bg-[#2f8a4b] hover:bg-[#236d3a] text-white text-xs font-bold text-center"
                      >
                        WhatsApp Author
                      </a>
                      <a
                        href={`mailto:${selected.primary_author_email}?subject=${encodeURIComponent(`[${selected.tracking_id}] ${STATUS_META[editStatus].label} – ${SITE_CONFIG.shortName}`)}&body=${encodeURIComponent(buildAuthorNotifyMessage(selected))}`}
                        className="py-2 rounded-xl bg-[#07214a] hover:bg-[#0b3370] text-white text-xs font-bold text-center"
                      >
                        Email Author
                      </a>
                    </div>
                  </div>

                  {/* Watermark, Assign Number & Publish Live */}
                  <div className="pt-4 border-t border-gray-100 space-y-3">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#07214a]">
                      2. Watermark, Paper No. &amp; Publish Live
                    </h4>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editPubNumber}
                        onChange={(e) => setEditPubNumber(e.target.value)}
                        className="flex-1 px-3 py-2 border border-blue-200 bg-blue-50/40 rounded-xl text-xs font-mono font-bold text-[#07214a]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditPubNumber(
                            generatePublicationNumber(SITE_CONFIG.year, editVolume, editIssue)
                          )
                        }
                        className="px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-[#07214a] text-[11px] font-bold cursor-pointer whitespace-nowrap"
                      >
                        New No.
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input
                        type="text"
                        value={editVolume}
                        onChange={(e) => setEditVolume(e.target.value)}
                        placeholder="Vol."
                        className="px-2.5 py-2 border border-gray-200 rounded-lg text-xs"
                      />
                      <input
                        type="text"
                        value={editIssue}
                        onChange={(e) => setEditIssue(e.target.value)}
                        placeholder="Issue"
                        className="px-2.5 py-2 border border-gray-200 rounded-lg text-xs"
                      />
                      <input
                        type="date"
                        value={editPublishDate}
                        onChange={(e) => setEditPublishDate(e.target.value)}
                        className="px-2 py-2 border border-gray-200 rounded-lg text-[11px]"
                      />
                    </div>
                    <input
                      type="text"
                      value={watermarkText}
                      onChange={(e) => setWatermarkText(e.target.value)}
                      placeholder="Watermark text"
                      className="w-full px-3 py-2 border border-gray-200 rounded-xl text-xs"
                    />
                    <div className="border-2 border-dashed border-gray-300 rounded-xl p-3 text-center relative hover:border-[#0b3370] bg-gray-50">
                      <input
                        id={publishPdfInputId}
                        type="file"
                        accept="application/pdf,.pdf"
                        onChange={(e) => setFinalPdfFile(e.target.files?.[0] || null)}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <p className="text-xs font-semibold text-gray-700">
                        {finalPdfFile
                          ? `Selected: ${finalPdfFile.name}`
                          : "Click to upload final .PDF to watermark & publish"}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={publishing}
                      onClick={handleWatermarkAndPublish}
                      className="btn-accent w-full py-3 rounded-xl text-[#07214a] text-xs font-extrabold shadow-sm cursor-pointer disabled:opacity-60"
                    >
                      {publishing
                        ? "Watermarking, Generating Certificate & Publishing…"
                        : "Stamp Watermark, Generate Certificate & Publish Live"}
                    </button>

                    {(selected.published_pdf_url || selected.certificate_pdf_url) && (
                      <div className="flex flex-wrap gap-2 pt-2">
                        {selected.published_pdf_url && (
                          <a
                            href={selected.published_pdf_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-[#0b3370] underline"
                          >
                            View Published PDF
                          </a>
                        )}
                        {selected.certificate_pdf_url && (
                          <a
                            href={selected.certificate_pdf_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-semibold text-[#b87e0c] underline"
                          >
                            View Certificate PDF
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
