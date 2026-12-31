"use client";

import { useState, useId, useEffect } from "react";
import Link from "next/link";
import UtilityBar from "@/components/UtilityBar";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import WhatsAppFAB from "@/components/WhatsAppFAB";
import { SITE_CONFIG, buildMailtoUrl, buildWhatsAppUrl } from "@/lib/siteConfig";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

interface AuthorData {
  name: string;
  designation: string;
  institution: string;
  phone: string;
  email: string;
}

const initialAuthor: AuthorData = {
  name: "",
  designation: "",
  institution: "",
  phone: "",
  email: "",
};

export default function SubmitPaperPage() {
  // Paper Details
  const [paperTitle, setPaperTitle] = useState("");
  const [abstract, setAbstract] = useState("");
  const [keywords, setKeywords] = useState("");
  const [researchType, setResearchType] = useState("");
  const [researchArea, setResearchArea] = useState("");
  const [countryCode, setCountryCode] = useState("+91");
  const [file, setFile] = useState<File | null>(null);

  // Author Details
  const [authorCategory, setAuthorCategory] = useState("");
  const [numAuthors, setNumAuthors] = useState<number>(1);
  const [authors, setAuthors] = useState<AuthorData[]>([
    { ...initialAuthor },
    { ...initialAuthor },
    { ...initialAuthor },
    { ...initialAuthor },
    { ...initialAuthor },
  ]);

  // Address of Communication
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("India");
  const [postalCode, setPostalCode] = useState("");

  // Verification & Notes
  const [notifyVia, setNotifyVia] = useState<"both" | "whatsapp" | "email">("both");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [referenceCode, setReferenceCode] = useState("");
  const [editorMessage, setEditorMessage] = useState("");
  const [captchaInput, setCaptchaInput] = useState("");
  const [captchaNums, setCaptchaNums] = useState({ a: 3, b: 5 });

  // UI state
  const [submitting, setSubmitting] = useState(false);
  const [submittedPaperId, setSubmittedPaperId] = useState<string | null>(null);
  const [savedToDatabase, setSavedToDatabase] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fileInputId = useId();

  useEffect(() => {
    generateCaptcha();
  }, []);

  const generateCaptcha = () => {
    const a = Math.floor(Math.random() * 9) + 1;
    const b = Math.floor(Math.random() * 9) + 1;
    setCaptchaNums({ a, b });
    setCaptchaInput("");
  };

  const handleAuthorChange = (index: number, field: keyof AuthorData, value: string) => {
    setAuthors((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      const ext = selected.name.split(".").pop()?.toLowerCase();
      if (ext !== "doc" && ext !== "docx") {
        setFormError("Only MS Word files (.doc or .docx) are allowed for submission.");
        return;
      }
      setFile(selected);
      setFormError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!paperTitle.trim()) {
      setFormError("Please enter the Paper Title.");
      return;
    }
    if (!abstract.trim()) {
      setFormError("Please provide an Abstract for your manuscript.");
      return;
    }
    if (!keywords.trim()) {
      setFormError("Please enter at least 3-5 keywords.");
      return;
    }
    if (!researchType) {
      setFormError("Please select a Research Type.");
      return;
    }
    if (!researchArea) {
      setFormError("Please select a Research Area.");
      return;
    }
    if (!file) {
      setFormError("Please upload your manuscript file (.doc / .docx).");
      return;
    }
    if (!authorCategory) {
      setFormError("Please select the primary Author Category.");
      return;
    }

    const author1 = authors[0];
    if (!author1.name.trim() || !author1.email.trim() || !author1.phone.trim()) {
      setFormError("Please provide Name, Email, and Contact Number for Author 1 (Corresponding Author).");
      return;
    }

    if (!addressLine1.trim() || !city.trim() || !state.trim() || !postalCode.trim()) {
      setFormError("Please fill in complete Address of Communication (Line 1, City, State, Postal Code).");
      return;
    }

    if (parseInt(captchaInput, 10) !== captchaNums.a + captchaNums.b) {
      setFormError(`Captcha answer is incorrect! ${captchaNums.a} + ${captchaNums.b} = ? Please try again.`);
      generateCaptcha();
      return;
    }

    if (!termsAccepted) {
      setFormError("You must accept the terms, copyright declaration, and publication ethics.");
      return;
    }

    setSubmitting(true);
    setSavedToDatabase(false);

    try {
      const supabase = getSupabaseClient();
      const activeAuthors = authors.slice(0, numAuthors);

      if (supabase && isSupabaseConfigured) {
        // 1. Get atomic Tracking ID from Supabase sequence RPC
        const { data: seqId, error: rpcErr } = await supabase.rpc("generate_tracking_id");
        const trackingId =
          !rpcErr && typeof seqId === "string" && seqId
            ? seqId
            : `${SITE_CONFIG.shortName}-${SITE_CONFIG.year}-${Math.floor(1000 + Math.random() * 9000)}`;

        // 2. Upload manuscript (.doc / .docx) into private `manuscripts` bucket
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const storagePath = `${trackingId}/${Date.now()}_${safeName}`;
        const { error: uploadErr } = await supabase.storage
          .from("manuscripts")
          .upload(storagePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type || "application/octet-stream",
          });

        if (uploadErr) {
          throw new Error(`File upload failed: ${uploadErr.message}`);
        }

        // 3. Insert submission row into `papers` table
        const { error: insertErr } = await supabase.from("papers").insert({
          tracking_id: trackingId,
          title: paperTitle.trim(),
          abstract: abstract.trim(),
          keywords: keywords.trim(),
          research_type: researchType,
          research_area: researchArea,
          author_category: authorCategory,
          country_code: countryCode,
          num_authors: numAuthors,
          authors: activeAuthors,
          primary_author_name: author1.name.trim(),
          primary_author_email: author1.email.trim(),
          primary_author_phone: `${countryCode} ${author1.phone.trim()}`,
          primary_institution: author1.institution.trim() || null,
          address_line1: addressLine1.trim(),
          address_line2: addressLine2.trim() || null,
          city: city.trim(),
          state: state.trim(),
          country,
          postal_code: postalCode.trim(),
          notify_via: notifyVia,
          reference_code: referenceCode.trim() || null,
          editor_message: editorMessage.trim() || null,
          manuscript_path: storagePath,
          manuscript_filename: file.name,
          status: "submitted",
          volume: SITE_CONFIG.volume,
          issue: SITE_CONFIG.issue,
        });

        if (insertErr) {
          throw new Error(`Database save failed: ${insertErr.message}`);
        }

        setSavedToDatabase(true);
        setSubmittedPaperId(trackingId);
      } else {
        // Fallback preview mode before NEXT_PUBLIC_SUPABASE_ANON_KEY is configured
        const fallbackId = `${SITE_CONFIG.shortName}-${SITE_CONFIG.year}-${Math.floor(1000 + Math.random() * 9000)}`;
        setSavedToDatabase(false);
        setSubmittedPaperId(fallbackId);
      }

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error(err);
      setFormError(
        err instanceof Error
          ? err.message
          : "Submission failed. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSubmittedPaperId(null);
    setPaperTitle("");
    setAbstract("");
    setKeywords("");
    setResearchType("");
    setResearchArea("");
    setFile(null);
    setAuthorCategory("");
    setNumAuthors(1);
    setAuthors([
      { ...initialAuthor },
      { ...initialAuthor },
      { ...initialAuthor },
      { ...initialAuthor },
      { ...initialAuthor },
    ]);
    setAddressLine1("");
    setAddressLine2("");
    setCity("");
    setState("");
    setPostalCode("");
    setTermsAccepted(false);
    setReferenceCode("");
    setEditorMessage("");
    generateCaptcha();
  };

  const submissionSummaryText = submittedPaperId
    ? [
        `Paper Submission – ${SITE_CONFIG.shortName}`,
        `Paper Number / ID: ${submittedPaperId}`,
        `Title: ${paperTitle}`,
        `Research Area: ${researchArea}`,
        `Research Type: ${researchType}`,
        `Author 1: ${authors[0].name} (${authors[0].institution || "N/A"})`,
        `Contact: ${countryCode} ${authors[0].phone} | ${authors[0].email}`,
        `Manuscript File: ${file?.name || "Uploaded"}`,
        `Preferred Updates/Corrections via: ${notifyVia.toUpperCase()}`,
        editorMessage ? `Note for Editor: ${editorMessage}` : "",
      ]
        .filter(Boolean)
        .join("\n")
    : "";

  const waSubmissionUrl = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.shortName} Editorial Team,\nI have submitted a paper. Please share journal updates & corrections (गलतियाँ) here:\n\n${submissionSummaryText}`
  );

  const emailSubmissionUrl = buildMailtoUrl(
    `New Paper Submission [${submittedPaperId}] – ${SITE_CONFIG.shortName}`,
    `Hello ${SITE_CONFIG.shortName} Editorial Team,\n\nPlease find my submission details below (I have attached the .doc/.docx manuscript if needed):\n\n${submissionSummaryText}\n\nThank you.`
  );

  const waCorrectionDirectUrl = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.shortName} Team, I want to request journal information or report a correction (गलतियाँ) for my manuscript.`
  );

  const emailCorrectionDirectUrl = buildMailtoUrl(
    `Correction / Journal Info – ${SITE_CONFIG.shortName}`,
    `Hello ${SITE_CONFIG.shortName} Editorial Team,\n\nPaper ID / Number:\nCorrection or Question:\n`
  );

  return (
    <>
      <UtilityBar />
      <Navbar />

      {/* Breadcrumb banner */}
      <section className="bg-gradient-to-r from-[#07214a] via-[#0b3370] to-[#165a9d] text-white py-8 border-b border-[#d49a1a]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-blue-200 mb-2">
                <Link href="/" className="hover:text-white transition-colors">
                  Home
                </Link>
                <span>/</span>
                <span className="text-[#f2be38] font-semibold">Submit Paper</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Online Paper Submission (Docs Form)
              </h1>
              <p className="text-sm text-blue-100 mt-1">
                {SITE_CONFIG.fullName} ({SITE_CONFIG.shortName}) • {SITE_CONFIG.tagline}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                {SITE_CONFIG.volume}, {SITE_CONFIG.issue} Open
              </span>
              <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#d49a1a] text-[#07214a]">
                {SITE_CONFIG.indianFee} / {SITE_CONFIG.foreignFee}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-column layout */}
      <main className="bg-[#f4f6f9] min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-[1fr_320px] lg:gap-8 items-start">
            {/* ══ LEFT MAIN FORM COLUMN ══ */}
            <div className="min-w-0">
              {submittedPaperId ? (
                <div className="bg-white rounded-2xl border border-emerald-200 p-6 sm:p-8 shadow-sm text-center">
                  <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <span className="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 text-xs font-bold rounded-full mb-2">
                    Submission Received
                  </span>
                  <h2 className="text-2xl font-black text-[#07214a] mb-2">
                    Manuscript Submitted Successfully!
                  </h2>
                  <p className="text-gray-600 text-sm max-w-lg mx-auto mb-4">
                    {savedToDatabase ? (
                      <>
                        Your manuscript and file have been <strong>saved to the {SITE_CONFIG.shortName} Editorial Portal</strong>.
                        Use the Tracking ID below anytime on our{" "}
                        <Link href={`/status?id=${encodeURIComponent(submittedPaperId)}`} className="text-[#0b3370] font-semibold underline">
                          Track Paper Status
                        </Link>{" "}
                        page to view review updates and corrections (गलतियाँ).
                      </>
                    ) : (
                      <>
                        Your paper received a temporary reference number. (Note: database key is not yet set on this deployment — please send your details via WhatsApp or Email below.)
                      </>
                    )}
                  </p>

                  <div className="bg-gradient-to-br from-[#f8fafc] to-blue-50/60 border border-blue-100 rounded-xl p-5 max-w-md mx-auto mb-6 text-left">
                    <div className="flex justify-between items-center gap-2 pb-3 border-b border-blue-100">
                      <span className="text-xs text-gray-500 font-medium">Assigned Paper Number</span>
                      <span className="text-sm sm:text-base font-black text-[#0b3370] font-mono">
                        {submittedPaperId}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-100 text-xs gap-2">
                      <span className="text-gray-500">Paper Title</span>
                      <span className="font-semibold text-gray-800 truncate max-w-[220px]" title={paperTitle}>
                        {paperTitle}
                      </span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-100 text-xs gap-2">
                      <span className="text-gray-500">Corresponding Author</span>
                      <span className="font-semibold text-gray-800">{authors[0].name}</span>
                    </div>
                    <div className="flex justify-between items-center py-2 border-b border-gray-100 text-xs gap-2">
                      <span className="text-gray-500">Updates / Corrections Via</span>
                      <span className="font-bold text-[#0b3370] uppercase">{notifyVia}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 text-xs gap-2">
                      <span className="text-gray-500">Post-Publish Step</span>
                      <span className="font-bold text-[#b87e0c]">Watermark &amp; Final Number</span>
                    </div>
                  </div>

                  {/* Direct Email & WhatsApp Alert Buttons */}
                  <div className="bg-amber-50/70 border border-[#d49a1a]/40 rounded-xl p-4 max-w-lg mx-auto mb-6">
                    <p className="text-xs font-bold text-[#07214a] mb-3">
                      Send Confirmation &amp; Receive Updates / Corrections (जानकारी व गलतियाँ):
                    </p>
                    <div className="flex flex-wrap justify-center gap-3">
                      <a
                        href={waSubmissionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2f8a4b] hover:bg-[#236d3a] text-white text-sm font-semibold shadow-sm transition-colors"
                      >
                        Notify on WhatsApp
                      </a>
                      <a
                        href={emailSubmissionUrl}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0b3370] hover:bg-[#07214a] text-white text-sm font-semibold shadow-sm transition-colors"
                      >
                        Send via Email
                      </a>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-2.5">
                      Tip: Attach your <strong>{file?.name}</strong> file when your email client opens.
                    </p>
                  </div>

                  <div className="flex flex-wrap justify-center gap-2.5 sm:gap-3">
                    <Link
                      href={`/status?id=${encodeURIComponent(submittedPaperId)}`}
                      className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#0b3370] hover:bg-[#07214a] text-white text-sm font-semibold shadow-sm transition-colors"
                    >
                      Track Paper Status
                    </Link>
                    <button
                      onClick={() => window.print()}
                      className="w-full sm:w-auto justify-center inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-semibold transition-colors cursor-pointer"
                    >
                      Print Receipt
                    </button>
                    <button
                      onClick={resetForm}
                      className="btn-accent w-full sm:w-auto justify-center inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-[#07214a] text-sm font-bold shadow-md cursor-pointer"
                    >
                      Submit Another Paper
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* ── DOCS FORM OPTION BANNER ── */}
                  <div className="bg-white rounded-2xl border border-blue-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0b3370] border border-blue-100 flex items-center justify-center flex-shrink-0">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                      <div>
                        <h2 className="font-bold text-[#07214a] text-sm">
                          Two Easy Ways to Submit via Docs Form
                        </h2>
                        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                          Upload your <strong>.doc / .docx</strong> manuscript in the built-in form below, or submit directly through our official <strong>Google Docs Form</strong>.
                        </p>
                      </div>
                    </div>
                    <a
                      href={SITE_CONFIG.googleFormUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-accent flex-shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-[#07214a] text-xs font-bold shadow-sm whitespace-nowrap"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                      Open Google Form
                    </a>
                  </div>

                  {/* ── 1. IMPORTANT INSTRUCTIONS ALERT BOX ── */}
                  <div className="bg-amber-50/80 border-l-4 border-[#0b3370] rounded-r-xl p-5 shadow-sm">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-[#0b3370]/10 text-[#0b3370] flex items-center justify-center flex-shrink-0 mt-0.5">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                      </div>
                      <div className="space-y-1.5 flex-1">
                        <h2 className="font-bold text-[#07214a] text-base">
                          Important Instructions for Manuscript Submission
                        </h2>
                        <ul className="text-xs text-gray-700 space-y-1.5 list-disc list-inside pt-1 leading-relaxed">
                          <li>
                            Submit original, unpublished research papers only (plagiarism must be &lt; 10%).
                          </li>
                          <li>
                            Manuscripts must be in <strong>MS Word format (.doc or .docx)</strong> via this Docs form or our Google Form link above.
                          </li>
                          <li>
                            <strong>Journal Info &amp; Corrections (गलतियाँ):</strong> All review updates, status alerts, and error corrections are sent via <strong>Email / WhatsApp</strong>.
                          </li>
                          <li>
                            <strong>After Publication:</strong> Your final published PDF receives an official <strong>{SITE_CONFIG.shortName} watermark and unique publication number</strong>.
                          </li>
                          <li>
                            Publication fee: <strong>{SITE_CONFIG.indianFee} (Indian Authors)</strong> / <strong>{SITE_CONFIG.foreignFee} (Foreign Authors)</strong>, payable only after acceptance.
                          </li>
                        </ul>
                        <div className="flex flex-wrap gap-2 pt-2">
                          <a
                            href={waCorrectionDirectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2f8a4b] text-white text-[11px] font-semibold hover:bg-[#236d3a] transition-colors"
                          >
                            Ask / Report Correction on WhatsApp
                          </a>
                          <a
                            href={emailCorrectionDirectUrl}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0b3370] text-white text-[11px] font-semibold hover:bg-[#07214a] transition-colors"
                          >
                            Email Editorial Desk
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* FORM ERROR MESSAGE */}
                  {formError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                      <svg className="w-5 h-5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                      <span>{formError}</span>
                    </div>
                  )}

                  {/* ── 2. PAPER DETAILS SECTION ── */}
                  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                    <div className="flex items-center gap-3 pb-4 mb-5 border-b border-gray-100">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0b3370] to-[#165a9d] text-white flex items-center justify-center font-bold text-sm">
                        1
                      </div>
                      <div>
                        <h2 className="font-bold text-[#07214a] text-lg">Paper Details</h2>
                        <p className="text-xs text-gray-500">Provide title, abstract, keywords, and upload your .doc/.docx manuscript</p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Paper Title <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={paperTitle}
                          onChange={(e) => setPaperTitle(e.target.value)}
                          placeholder="e.g. Impact of Digital Pedagogy on Multidisciplinary Higher Education in India"
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#0b3370] focus:ring-1 focus:ring-[#0b3370] transition-all bg-white"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Abstract <span className="text-red-500">*</span>
                          </label>
                          <span className="text-[11px] text-gray-400">Recommended: 150 – 350 words</span>
                        </div>
                        <textarea
                          required
                          rows={4}
                          value={abstract}
                          onChange={(e) => setAbstract(e.target.value)}
                          placeholder="Enter a structured abstract highlighting background, objectives, methodology, key findings, and conclusion…"
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#0b3370] focus:ring-1 focus:ring-[#0b3370] transition-all bg-white leading-relaxed resize-y"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Keywords <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={keywords}
                          onChange={(e) => setKeywords(e.target.value)}
                          placeholder="e.g. Multidisciplinary Research, Education, Innovation, Methodology (comma separated)"
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#0b3370] focus:ring-1 focus:ring-[#0b3370] transition-all bg-white"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                            Research Type <span className="text-red-500">*</span>
                          </label>
                          <select
                            required
                            value={researchType}
                            onChange={(e) => setResearchType(e.target.value)}
                            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-[#0b3370] transition-all bg-white"
                          >
                            <option value="">Select Type</option>
                            <option value="Research Paper">Research Paper</option>
                            <option value="Review Paper">Review Paper</option>
                            <option value="Case Study">Case Study</option>
                            <option value="Short Communication">Short Communication</option>
                            <option value="Comparative Study">Comparative Study</option>
                            <option value="Methodology Article">Methodology Article</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                            Research Area <span className="text-red-500">*</span>
                          </label>
                          <select
                            required
                            value={researchArea}
                            onChange={(e) => setResearchArea(e.target.value)}
                            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-[#0b3370] transition-all bg-white"
                          >
                            <option value="">Select Area</option>
                            <option value="Education & Pedagogy">Education &amp; Pedagogy</option>
                            <option value="Arts, Literature & Humanities">Arts, Literature &amp; Humanities</option>
                            <option value="Social Sciences">Social Sciences</option>
                            <option value="Science & Technology">Science &amp; Technology</option>
                            <option value="Computer Science & IT">Computer Science &amp; IT</option>
                            <option value="Management & Commerce">Management &amp; Commerce</option>
                            <option value="Agriculture & Life Sciences">Agriculture &amp; Life Sciences</option>
                            <option value="Multidisciplinary Research">Multidisciplinary Research</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                            Country Code <span className="text-red-500">*</span>
                          </label>
                          <select
                            value={countryCode}
                            onChange={(e) => setCountryCode(e.target.value)}
                            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-[#0b3370] transition-all bg-white"
                          >
                            <option value="+91">+91 (India)</option>
                            <option value="+1">+1 (USA / Canada)</option>
                            <option value="+44">+44 (UK)</option>
                            <option value="+61">+61 (Australia)</option>
                            <option value="+971">+971 (UAE)</option>
                            <option value="+49">+49 (Germany)</option>
                            <option value="+65">+65 (Singapore)</option>
                            <option value="+60">+60 (Malaysia)</option>
                            <option value="+880">+880 (Bangladesh)</option>
                            <option value="+977">+977 (Nepal)</option>
                            <option value="+234">+234 (Nigeria)</option>
                            <option value="+27">+27 (South Africa)</option>
                          </select>
                        </div>
                      </div>

                      {/* Upload Paper file input */}
                      <div className="pt-2">
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Upload Manuscript File (.doc / .docx) <span className="text-red-500">*</span>
                        </label>
                        <div className="relative border-2 border-dashed border-gray-300 hover:border-[#0b3370] rounded-2xl p-4 sm:p-6 text-center transition-colors bg-[#f8fafc] hover:bg-blue-50/40 cursor-pointer">
                          <input
                            id={fileInputId}
                            type="file"
                            accept=".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            onChange={handleFileChange}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                          <div className="flex flex-col items-center justify-center gap-2">
                            <div className="w-12 h-12 rounded-full bg-blue-100 text-[#0b3370] flex items-center justify-center">
                              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                              </svg>
                            </div>
                            {file ? (
                              <div className="max-w-full">
                                <p className="font-semibold text-[#07214a] text-sm break-all">{file.name}</p>
                                <p className="text-xs text-emerald-600 mt-0.5">
                                  {(file.size / (1024 * 1024)).toFixed(2)} MB • File Ready for Submission
                                </p>
                              </div>
                            ) : (
                              <div>
                                <p className="text-sm font-semibold text-gray-700">
                                  Drag and drop your manuscript here, or{" "}
                                  <span className="text-[#0b3370] underline">browse</span>
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                  Accepted formats: <strong>.doc, .docx</strong> (Max size: 25 MB)
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* ── 3. AUTHOR DETAILS SECTION ── */}
                  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                    <div className="flex items-center gap-3 pb-4 mb-5 border-b border-gray-100">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0b3370] to-[#165a9d] text-white flex items-center justify-center font-bold text-sm">
                        2
                      </div>
                      <div>
                        <h2 className="font-bold text-[#07214a] text-lg">Author Details</h2>
                        <p className="text-xs text-gray-500">Provide details for primary author and co-authors (up to 5)</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Author Category <span className="text-red-500">*</span>
                        </label>
                        <select
                          required
                          value={authorCategory}
                          onChange={(e) => setAuthorCategory(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-[#0b3370] transition-all bg-white"
                        >
                          <option value="">Select Author Category</option>
                          <option value="Academician / Faculty">Academician / Faculty</option>
                          <option value="Research Scholar (PhD / M.Phil)">Research Scholar (PhD / M.Phil)</option>
                          <option value="Postgraduate Student (PG)">Postgraduate Student (PG)</option>
                          <option value="Undergraduate Student (UG)">Undergraduate Student (UG)</option>
                          <option value="Industry Professional / Corporate">Industry Professional / Corporate</option>
                          <option value="Independent Researcher">Independent Researcher</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Number of Authors <span className="text-red-500">*</span>
                        </label>
                        <select
                          value={numAuthors}
                          onChange={(e) => setNumAuthors(parseInt(e.target.value, 10))}
                          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-[#0b3370] transition-all bg-white"
                        >
                          <option value={1}>1 Author</option>
                          <option value={2}>2 Authors</option>
                          <option value={3}>3 Authors</option>
                          <option value={4}>4 Authors</option>
                          <option value={5}>5 Authors</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-5">
                      {[0, 1, 2, 3, 4].slice(0, numAuthors).map((index) => {
                        const author = authors[index];
                        const isPrimary = index === 0;

                        return (
                          <div
                            key={index}
                            className={`rounded-xl border p-4 transition-all ${
                              isPrimary
                                ? "border-blue-200 bg-blue-50/35"
                                : "border-gray-200 bg-gray-50/50"
                            }`}
                          >
                            <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-200/60">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${
                                    isPrimary
                                      ? "bg-[#0b3370] text-white"
                                      : "bg-gray-300 text-gray-700"
                                  }`}
                                >
                                  {index + 1}
                                </span>
                                <h3 className="font-bold text-sm text-gray-800">
                                  {isPrimary
                                    ? "Author 1 (Corresponding Author)"
                                    : `Author ${index + 1} (Co-Author)`}
                                </h3>
                              </div>
                              {isPrimary && (
                                <span className="bg-[#d49a1a]/20 text-[#07214a] text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                                  Primary Contact
                                </span>
                              )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                              <div>
                                <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                                  Full Name {isPrimary && <span className="text-red-500">*</span>}
                                </label>
                                <div className="relative">
                                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                  </span>
                                  <input
                                    type="text"
                                    required={isPrimary}
                                    value={author.name}
                                    onChange={(e) => handleAuthorChange(index, "name", e.target.value)}
                                    placeholder="e.g. Dr. Ananya Verma"
                                    className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-[#0b3370] bg-white transition-all"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                                  Designation
                                </label>
                                <div className="relative">
                                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                  </span>
                                  <input
                                    type="text"
                                    value={author.designation}
                                    onChange={(e) => handleAuthorChange(index, "designation", e.target.value)}
                                    placeholder="e.g. Assistant Professor"
                                    className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-[#0b3370] bg-white transition-all"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                                  University / College / Institute
                                </label>
                                <div className="relative">
                                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                                    </svg>
                                  </span>
                                  <input
                                    type="text"
                                    value={author.institution}
                                    onChange={(e) => handleAuthorChange(index, "institution", e.target.value)}
                                    placeholder="e.g. University of Delhi"
                                    className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-[#0b3370] bg-white transition-all"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                                  WhatsApp / Contact Number {isPrimary && <span className="text-red-500">*</span>}
                                </label>
                                <div className="relative">
                                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                  </span>
                                  <input
                                    type="tel"
                                    required={isPrimary}
                                    value={author.phone}
                                    onChange={(e) => handleAuthorChange(index, "phone", e.target.value)}
                                    placeholder="e.g. 9876543210"
                                    className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-[#0b3370] bg-white transition-all"
                                  />
                                </div>
                              </div>

                              <div className="sm:col-span-2 lg:col-span-2">
                                <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                                  Email Address {isPrimary && <span className="text-red-500">*</span>}
                                </label>
                                <div className="relative">
                                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-gray-400">
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                  </span>
                                  <input
                                    type="email"
                                    required={isPrimary}
                                    value={author.email}
                                    onChange={(e) => handleAuthorChange(index, "email", e.target.value)}
                                    placeholder="e.g. author@university.ac.in"
                                    className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-800 focus:outline-none focus:border-[#0b3370] bg-white transition-all"
                                  />
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* ── 4. ADDRESS OF COMMUNICATION SECTION ── */}
                  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                    <div className="flex items-center gap-3 pb-4 mb-5 border-b border-gray-100">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0b3370] to-[#165a9d] text-white flex items-center justify-center font-bold text-sm">
                        3
                      </div>
                      <div>
                        <h2 className="font-bold text-[#07214a] text-lg">Address of Communication</h2>
                        <p className="text-xs text-gray-500">Mailing address for publication certificates and journal copies</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Address Line 1 <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={addressLine1}
                          onChange={(e) => setAddressLine1(e.target.value)}
                          placeholder="House / Flat No., Department, Building Name"
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-[#0b3370] transition-all bg-white"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Address Line 2 (Optional)
                        </label>
                        <input
                          type="text"
                          value={addressLine2}
                          onChange={(e) => setAddressLine2(e.target.value)}
                          placeholder="Street, Landmark, Area"
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-[#0b3370] transition-all bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          City <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="e.g. New Delhi"
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-[#0b3370] transition-all bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          State / Province <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                          placeholder="e.g. Delhi"
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-[#0b3370] transition-all bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Country <span className="text-red-500">*</span>
                        </label>
                        <select
                          required
                          value={country}
                          onChange={(e) => setCountry(e.target.value)}
                          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-700 focus:outline-none focus:border-[#0b3370] transition-all bg-white"
                        >
                          <option value="India">India</option>
                          <option value="United States">United States</option>
                          <option value="United Kingdom">United Kingdom</option>
                          <option value="Australia">Australia</option>
                          <option value="Canada">Canada</option>
                          <option value="Germany">Germany</option>
                          <option value="Singapore">Singapore</option>
                          <option value="United Arab Emirates">United Arab Emirates</option>
                          <option value="Bangladesh">Bangladesh</option>
                          <option value="Nepal">Nepal</option>
                          <option value="Sri Lanka">Sri Lanka</option>
                          <option value="Nigeria">Nigeria</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Postal Code / PIN <span className="text-red-500">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={postalCode}
                          onChange={(e) => setPostalCode(e.target.value)}
                          placeholder="e.g. 110001"
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-[#0b3370] transition-all bg-white"
                        />
                      </div>
                    </div>
                  </div>

                  {/* ── 5. VERIFICATION & SUBMISSION CONTROLS ── */}
                  <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-5">
                    {/* Preferred channel for updates & corrections */}
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                        Send Journal Info &amp; Corrections (गलतियाँ) Via
                      </label>
                      <div className="flex flex-wrap gap-2.5">
                        {[
                          { id: "both", label: "Both Email & WhatsApp" },
                          { id: "whatsapp", label: "WhatsApp Only" },
                          { id: "email", label: "Email Only" },
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setNotifyVia(opt.id as "both" | "whatsapp" | "email")}
                            className={`px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                              notifyVia === opt.id
                                ? "bg-[#0b3370] text-white border-[#0b3370] shadow-sm"
                                : "bg-gray-50 text-gray-700 border-gray-200 hover:border-[#0b3370]"
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                          Reference Code (Optional)
                        </label>
                        <input
                          type="text"
                          value={referenceCode}
                          onChange={(e) => setReferenceCode(e.target.value)}
                          placeholder="e.g. Conference ID / Referral Code"
                          className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-[#0b3370] transition-all bg-white"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Security Captcha <span className="text-red-500">*</span>
                          </label>
                          <button
                            type="button"
                            onClick={generateCaptcha}
                            className="text-[11px] text-[#0b3370] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            Refresh
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="px-3.5 sm:px-4 py-2.5 bg-blue-50 rounded-xl font-mono font-bold text-[#07214a] border border-blue-200 select-none tracking-widest text-center text-sm flex-shrink-0">
                            {captchaNums.a} + {captchaNums.b} =
                          </div>
                          <input
                            type="number"
                            required
                            value={captchaInput}
                            onChange={(e) => setCaptchaInput(e.target.value)}
                            placeholder="Ans"
                            className="flex-1 sm:flex-none sm:w-28 min-w-0 px-3 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 font-mono text-center focus:outline-none focus:border-[#0b3370] transition-all bg-white"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Special Message for Editor (Optional)
                      </label>
                      <textarea
                        rows={2}
                        value={editorMessage}
                        onChange={(e) => setEditorMessage(e.target.value)}
                        placeholder="Any special remarks, correction notes, or comments for the editorial board…"
                        className="w-full px-4 py-2 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-[#0b3370] transition-all bg-white resize-y"
                      />
                    </div>

                    <div className="pt-2">
                      <label className="flex items-start gap-3 cursor-pointer group">
                        <input
                          type="checkbox"
                          required
                          checked={termsAccepted}
                          onChange={(e) => setTermsAccepted(e.target.checked)}
                          className="mt-1 w-4 h-4 accent-[#0b3370] border-gray-300 rounded cursor-pointer"
                        />
                        <span className="text-xs text-gray-600 leading-relaxed group-hover:text-gray-900 transition-colors">
                          I hereby declare that this manuscript is <strong>original</strong>, has not been published
                          elsewhere, and agree to abide by{" "}
                          <strong>{SITE_CONFIG.shortName}&apos;s Publication Ethics</strong>. I understand that upon
                          publication, the final paper will bear the official {SITE_CONFIG.shortName} watermark and a
                          unique publication number.
                        </span>
                      </label>
                    </div>

                    <div className="pt-3 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                      <p className="text-xs text-gray-500">
                        Updates &amp; corrections delivered via Email / WhatsApp
                      </p>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-primary w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full text-white font-bold text-sm shadow-lg hover:shadow-xl transition-all disabled:opacity-60 cursor-pointer"
                      >
                        {submitting ? (
                          <>
                            <svg className="animate-spin w-4 h-4 text-white" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                            </svg>
                            Submitting Manuscript…
                          </>
                        ) : (
                          <>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                            </svg>
                            Submit Paper Now
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>

            {/* ══ RIGHT SIDEBAR ══ */}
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
