"use client";

import { Suspense, useEffect, useState, useId } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { PDFDocument, rgb, StandardFonts, degrees } from "pdf-lib";
import UtilityBar from "@/components/UtilityBar";
import Navbar from "@/components/Navbar";
import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import WhatsAppFAB from "@/components/WhatsAppFAB";
import { SITE_CONFIG, buildMailtoUrl, buildWhatsAppUrl } from "@/lib/siteConfig";

function generatePublicationNumber(year: string, vol: string, issue: string, seq?: number): string {
  const v = vol.replace(/[^0-9]/g, "") || "11";
  const iss = (issue.replace(/[^0-9]/g, "") || "5").padStart(2, "0");
  const num = seq ?? Math.floor(1000 + Math.random() * 9000);
  return `${SITE_CONFIG.shortName}-${year}-V${v}-I${iss}-${String(num).padStart(4, "0")}`;
}

function WatermarkToolInner() {
  const searchParams = useSearchParams();
  const fileInputId = useId();

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [paperTitle, setPaperTitle] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [institution, setInstitution] = useState("");
  const [volume, setVolume] = useState<string>(SITE_CONFIG.volume);
  const [issue, setIssue] = useState<string>(SITE_CONFIG.issue);
  const [publishDate, setPublishDate] = useState<string>(() => new Date().toISOString().split("T")[0]);
  const [paperNumber, setPaperNumber] = useState<string>("");
  const [watermarkText, setWatermarkText] = useState<string>(
    `${SITE_CONFIG.shortName} • PUBLISHED`
  );
  const [opacity, setOpacity] = useState<number>(0.14);
  const [includeLogoWatermark, setIncludeLogoWatermark] = useState<boolean>(true);
  const [includeDiagonalText, setIncludeDiagonalText] = useState<boolean>(true);

  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    const pNo = searchParams.get("paperNo");
    const pTitle = searchParams.get("title");
    const pAuthor = searchParams.get("author");
    setPaperNumber(pNo || generatePublicationNumber(SITE_CONFIG.year, SITE_CONFIG.volume, SITE_CONFIG.issue));
    if (pTitle) setPaperTitle(pTitle);
    if (pAuthor) setAuthorName(pAuthor);
  }, [searchParams]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    setError(null);
    setSuccessMsg(null);
    if (!selected) return;
    if (selected.type !== "application/pdf" && !selected.name.toLowerCase().endsWith(".pdf")) {
      setError("Please upload a valid PDF (.pdf) file to stamp the watermark and publication number.");
      return;
    }
    setPdfFile(selected);
  };

  const downloadBytes = (bytes: Uint8Array, filename: string) => {
    const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const fetchLogoBytes = async (): Promise<ArrayBuffer | null> => {
    try {
      const res = await fetch(SITE_CONFIG.logoPath);
      if (!res.ok) return null;
      return await res.arrayBuffer();
    } catch {
      return null;
    }
  };

  const handleStampPdf = async () => {
    if (!pdfFile) {
      setError("Please upload a PDF paper first, or use the 'Download Publication Certificate PDF' button below.");
      return;
    }
    if (!paperNumber.trim()) {
      setError("Please enter or generate a unique Publication Number.");
      return;
    }

    setProcessing(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const existingBytes = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(existingBytes);
      const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      let logoImage = null;
      if (includeLogoWatermark) {
        const logoBytes = await fetchLogoBytes();
        if (logoBytes) {
          logoImage = await pdfDoc.embedJpg(logoBytes);
        }
      }

      const pages = pdfDoc.getPages();
      const totalPages = pages.length;
      const navyColor = rgb(0.043, 0.2, 0.439); // #0b3370
      const goldColor = rgb(0.831, 0.604, 0.102); // #d49a1a
      const mutedColor = rgb(0.35, 0.4, 0.48);

      pages.forEach((page, idx) => {
        const { width, height } = page.getSize();

        // 1. Subtle centered AIJMR logo watermark
        if (logoImage) {
          const logoSize = Math.min(width, height) * 0.42;
          page.drawImage(logoImage, {
            x: (width - logoSize) / 2,
            y: (height - logoSize) / 2,
            width: logoSize,
            height: logoSize,
            opacity: Math.max(0.04, Math.min(0.3, opacity)),
          });
        }

        // 2. Diagonal text watermark
        if (includeDiagonalText && watermarkText.trim()) {
          const wmFontSize = Math.max(24, Math.min(48, width * 0.068));
          const wmWidth = helveticaBold.widthOfTextAtSize(watermarkText.trim(), wmFontSize);
          page.drawText(watermarkText.trim(), {
            x: width / 2 - wmWidth * 0.34,
            y: height / 2 - wmWidth * 0.25,
            size: wmFontSize,
            font: helveticaBold,
            color: navyColor,
            opacity: Math.max(0.04, Math.min(0.3, opacity)),
            rotate: degrees(38),
          });
        }

        // 3. Top Header Publication Number Strip
        const headerY = height - 22;
        page.drawLine({
          start: { x: 28, y: headerY - 6 },
          end: { x: width - 28, y: headerY - 6 },
          thickness: 0.75,
          color: goldColor,
        });

        page.drawText(`${SITE_CONFIG.shortName} | ${volume}, ${issue}`, {
          x: 28,
          y: headerY,
          size: 8,
          font: helveticaBold,
          color: navyColor,
        });

        const pubText = `Paper No: ${paperNumber.trim()}`;
        const pubTextWidth = helveticaBold.widthOfTextAtSize(pubText, 8);
        page.drawText(pubText, {
          x: width - 28 - pubTextWidth,
          y: headerY,
          size: 8,
          font: helveticaBold,
          color: navyColor,
        });

        // 4. Bottom Footer Strip
        const footerY = 16;
        page.drawLine({
          start: { x: 28, y: footerY + 12 },
          end: { x: width - 28, y: footerY + 12 },
          thickness: 0.6,
          color: navyColor,
          opacity: 0.5,
        });

        page.drawText(`${SITE_CONFIG.fullName} | Published: ${publishDate}`, {
          x: 28,
          y: footerY,
          size: 7.5,
          font: helvetica,
          color: mutedColor,
        });

        const pgLabel = `Page ${idx + 1} of ${totalPages}`;
        const pgWidth = helveticaBold.widthOfTextAtSize(pgLabel, 7.5);
        page.drawText(pgLabel, {
          x: width - 28 - pgWidth,
          y: footerY,
          size: 7.5,
          font: helveticaBold,
          color: navyColor,
        });
      });

      const outBytes = await pdfDoc.save();
      const safeId = paperNumber.trim().replace(/[^a-zA-Z0-9_-]/g, "_");
      downloadBytes(outBytes, `${safeId}_watermarked.pdf`);
      setSuccessMsg(`Watermarked PDF downloaded successfully with Publication No. ${paperNumber.trim()} (${totalPages} page${totalPages > 1 ? "s" : ""}).`);
    } catch (err) {
      console.error(err);
      setError("Could not process this PDF file. Please ensure it is not password-protected or corrupted.");
    } finally {
      setProcessing(false);
    }
  };

  const handleGenerateCertificate = async () => {
    if (!paperNumber.trim()) {
      setError("Please enter or generate a unique Publication Number.");
      return;
    }

    setProcessing(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([842, 595]); // Landscape A4
      const { width, height } = page.getSize();
      const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
      const timesBold = await pdfDoc.embedFont(StandardFonts.TimesRomanBold);
      const timesItalic = await pdfDoc.embedFont(StandardFonts.TimesRomanItalic);

      const navy = rgb(0.043, 0.2, 0.439);
      const navyDark = rgb(0.027, 0.129, 0.29);
      const gold = rgb(0.831, 0.604, 0.102);
      const darkText = rgb(0.14, 0.18, 0.24);
      const muted = rgb(0.38, 0.42, 0.5);

      // Outer decorative borders
      page.drawRectangle({
        x: 18,
        y: 18,
        width: width - 36,
        height: height - 36,
        borderColor: navyDark,
        borderWidth: 5,
      });
      page.drawRectangle({
        x: 28,
        y: 28,
        width: width - 56,
        height: height - 56,
        borderColor: gold,
        borderWidth: 2,
      });

      const logoBytes = await fetchLogoBytes();
      if (logoBytes) {
        const logoImg = await pdfDoc.embedJpg(logoBytes);
        // Subtle background watermark
        page.drawImage(logoImg, {
          x: (width - 280) / 2,
          y: (height - 280) / 2 - 10,
          width: 280,
          height: 280,
          opacity: 0.08,
        });
        // Header logo
        page.drawImage(logoImg, {
          x: (width - 96) / 2,
          y: height - 132,
          width: 96,
          height: 96,
        });
      }

      const drawCentered = (
        text: string,
        y: number,
        size: number,
        font: typeof helvetica,
        color: ReturnType<typeof rgb>
      ) => {
        const w = font.widthOfTextAtSize(text, size);
        page.drawText(text, { x: (width - w) / 2, y, size, font, color });
      };

      drawCentered(SITE_CONFIG.fullName.toUpperCase(), height - 154, 15, timesBold, navyDark);
      drawCentered(`(${SITE_CONFIG.shortName}) • ${SITE_CONFIG.tagline}`, height - 172, 10.5, timesItalic, gold);

      drawCentered("CERTIFICATE OF PUBLICATION", height - 222, 28, timesBold, navy);

      page.drawLine({
        start: { x: 220, y: height - 234 },
        end: { x: width - 220, y: height - 234 },
        thickness: 1.5,
        color: gold,
      });

      // Unique Publication Number pill
      const numText = `Publication No: ${paperNumber.trim()}`;
      const numW = helveticaBold.widthOfTextAtSize(numText, 11);
      page.drawRectangle({
        x: (width - (numW + 28)) / 2,
        y: height - 266,
        width: numW + 28,
        height: 24,
        color: rgb(0.94, 0.96, 1),
        borderColor: navy,
        borderWidth: 1,
      });
      drawCentered(numText, height - 258, 11, helveticaBold, navyDark);

      drawCentered("This is to certify that", height - 300, 12, helvetica, muted);
      drawCentered(authorName.trim() || "Corresponding Author", height - 332, 22, timesBold, navyDark);
      if (institution.trim()) {
        drawCentered(institution.trim(), height - 352, 11, helvetica, muted);
      }

      drawCentered("has successfully published a research paper titled", height - 384, 11.5, helvetica, muted);

      // Wrap title cleanly
      const displayTitle = `"${paperTitle.trim() || "Multidisciplinary Research Manuscript"}"`;
      const maxChars = 76;
      const lines: string[] = [];
      let current = "";
      for (const word of displayTitle.split(" ")) {
        if ((current + " " + word).trim().length > maxChars) {
          lines.push(current.trim());
          current = word;
        } else {
          current += " " + word;
        }
      }
      if (current.trim()) lines.push(current.trim());

      lines.slice(0, 3).forEach((ln, i) => {
        drawCentered(ln, height - 410 - i * 18, 13.5, timesBold, darkText);
      });

      drawCentered(
        `in ${SITE_CONFIG.shortName} (${volume}, ${issue}) — Published on ${publishDate}`,
        height - 472,
        11,
        helvetica,
        navy
      );

      // Footer signatures
      page.drawLine({ start: { x: 80, y: 84 }, end: { x: 250, y: 84 }, thickness: 1, color: muted });
      page.drawText("Publication Desk", { x: 120, y: 68, size: 10, font: helveticaBold, color: navyDark });
      page.drawText(`Date: ${publishDate}`, { x: 124, y: 54, size: 9, font: helvetica, color: muted });

      page.drawLine({ start: { x: width - 250, y: 84 }, end: { x: width - 80, y: 84 }, thickness: 1, color: muted });
      page.drawText("Editor-in-Chief", { x: width - 204, y: 68, size: 10, font: helveticaBold, color: navyDark });
      page.drawText(SITE_CONFIG.shortName, { x: width - 183, y: 54, size: 9, font: helvetica, color: gold });

      const outBytes = await pdfDoc.save();
      const safeId = paperNumber.trim().replace(/[^a-zA-Z0-9_-]/g, "_");
      downloadBytes(outBytes, `${safeId}_certificate.pdf`);
      setSuccessMsg(`Official Publication Certificate PDF downloaded for ${paperNumber.trim()}.`);
    } catch (err) {
      console.error(err);
      setError("Failed to generate the certificate PDF.");
    } finally {
      setProcessing(false);
    }
  };

  const notifyMessage = [
    `Official Publication Update – ${SITE_CONFIG.shortName}`,
    `Publication Number: ${paperNumber}`,
    paperTitle ? `Paper Title: ${paperTitle}` : "",
    authorName ? `Author: ${authorName}` : "",
    `Volume / Issue: ${volume}, ${issue}`,
    `Published Date: ${publishDate}`,
    `Status: Watermarked PDF & Publication Number Assigned`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <>
      <UtilityBar />
      <Navbar />

      {/* Banner */}
      <section className="bg-gradient-to-r from-[#07214a] via-[#0b3370] to-[#165a9d] text-white py-8 border-b border-[#d49a1a]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 text-xs text-blue-200 mb-2">
                <Link href="/" className="hover:text-white transition-colors">Home</Link>
                <span>/</span>
                <span className="text-[#f2be38] font-semibold">Watermark &amp; Paper Number</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Post-Publication Watermark &amp; Number Tool
              </h1>
              <p className="text-sm text-blue-100 mt-1">
                Stamp your published PDF with the official {SITE_CONFIG.shortName} logo watermark, diagonal text, and unique publication number — 100% private in your browser.
              </p>
            </div>
            <span className="self-start md:self-center px-3 py-1.5 rounded-full text-xs font-bold bg-[#d49a1a] text-[#07214a]">
              Client-Side PDF Engine
            </span>
          </div>
        </div>
      </section>

      <main className="bg-[#f4f6f9] min-h-screen py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-[1fr_320px] lg:gap-8 items-start">
            {/* LEFT CONTENT */}
            <div className="min-w-0 space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
                  {error}
                </div>
              )}
              {successMsg && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm space-y-3">
                  <p className="font-semibold">{successMsg}</p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={buildWhatsAppUrl(notifyMessage)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#2f8a4b] text-white text-xs font-semibold hover:bg-[#236d3a]"
                    >
                      Send Publication Info on WhatsApp
                    </a>
                    <a
                      href={buildMailtoUrl(
                        `Published Paper [${paperNumber}] – ${SITE_CONFIG.shortName}`,
                        `${notifyMessage}\n\n(Please attach the watermarked PDF & certificate.)`
                      )}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0b3370] text-white text-xs font-semibold hover:bg-[#07214a]"
                    >
                      Send via Email
                    </a>
                  </div>
                </div>
              )}

              {/* Settings Card */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#0b3370] to-[#165a9d] text-white flex items-center justify-center font-bold text-sm">
                    1
                  </div>
                  <div>
                    <h2 className="font-bold text-[#07214a] text-lg">Publication Number &amp; Stamp Details</h2>
                    <p className="text-xs text-gray-500">Auto-generated unique number added to every page header &amp; certificate</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Unique Publication Number
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        value={paperNumber}
                        onChange={(e) => setPaperNumber(e.target.value)}
                        className="flex-1 px-4 py-2.5 border border-blue-200 bg-blue-50/40 rounded-xl text-sm font-mono font-bold text-[#07214a] focus:outline-none focus:border-[#0b3370]"
                      />
                      <button
                        type="button"
                        onClick={() => setPaperNumber(generatePublicationNumber(SITE_CONFIG.year, volume, issue))}
                        className="btn-accent px-4 py-2.5 rounded-xl text-[#07214a] text-xs font-bold whitespace-nowrap cursor-pointer"
                      >
                        Generate New No.
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Paper Title (for Certificate)
                    </label>
                    <input
                      type="text"
                      value={paperTitle}
                      onChange={(e) => setPaperTitle(e.target.value)}
                      placeholder="Enter published paper title"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-[#0b3370]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Author Name (for Certificate)
                    </label>
                    <input
                      type="text"
                      value={authorName}
                      onChange={(e) => setAuthorName(e.target.value)}
                      placeholder="e.g. Dr. Ananya Verma"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-[#0b3370]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Institution (Optional)
                    </label>
                    <input
                      type="text"
                      value={institution}
                      onChange={(e) => setInstitution(e.target.value)}
                      placeholder="University / College"
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-[#0b3370]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Publication Date
                    </label>
                    <input
                      type="date"
                      value={publishDate}
                      onChange={(e) => setPublishDate(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-[#0b3370]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Volume
                    </label>
                    <input
                      type="text"
                      value={volume}
                      onChange={(e) => setVolume(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-[#0b3370]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                      Issue
                    </label>
                    <input
                      type="text"
                      value={issue}
                      onChange={(e) => setIssue(e.target.value)}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-[#0b3370]"
                    />
                  </div>
                </div>

                {/* Watermark Options */}
                <div className="pt-4 border-t border-gray-100 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div>
                      <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        Diagonal Watermark Text
                      </label>
                      <input
                        type="text"
                        value={watermarkText}
                        onChange={(e) => setWatermarkText(e.target.value)}
                        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-800 focus:outline-none focus:border-[#0b3370]"
                      />
                    </div>
                    <div>
                      <label className="flex justify-between text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                        <span>Watermark Opacity</span>
                        <span className="text-[#0b3370]">{Math.round(opacity * 100)}%</span>
                      </label>
                      <input
                        type="range"
                        min={0.05}
                        max={0.28}
                        step={0.01}
                        value={opacity}
                        onChange={(e) => setOpacity(parseFloat(e.target.value))}
                        className="w-full accent-[#0b3370]"
                      />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-5">
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeLogoWatermark}
                        onChange={(e) => setIncludeLogoWatermark(e.target.checked)}
                        className="w-4 h-4 accent-[#0b3370]"
                      />
                      Stamp {SITE_CONFIG.shortName} Logo Watermark
                    </label>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-gray-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeDiagonalText}
                        onChange={(e) => setIncludeDiagonalText(e.target.checked)}
                        className="w-4 h-4 accent-[#0b3370]"
                      />
                      Stamp Diagonal Text Watermark
                    </label>
                  </div>
                </div>
              </div>

              {/* PDF Upload + Actions */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-5">
                <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
                  <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-[#d49a1a] to-[#b87e0c] text-white flex items-center justify-center font-bold text-sm">
                    2
                  </div>
                  <div>
                    <h2 className="font-bold text-[#07214a] text-lg">Upload Published PDF &amp; Generate</h2>
                    <p className="text-xs text-gray-500">Upload the final PDF to stamp watermark &amp; paper number on every page</p>
                  </div>
                </div>

                <div className="relative border-2 border-dashed border-gray-300 hover:border-[#0b3370] rounded-2xl p-6 text-center transition-colors bg-[#f8fafc] hover:bg-blue-50/40 cursor-pointer">
                  <input
                    id={fileInputId}
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-12 h-12 rounded-full bg-blue-100 text-[#0b3370] flex items-center justify-center">
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                    </div>
                    {pdfFile ? (
                      <div>
                        <p className="font-semibold text-[#07214a] text-sm">{pdfFile.name}</p>
                        <p className="text-xs text-emerald-600 mt-0.5">
                          {(pdfFile.size / (1024 * 1024)).toFixed(2)} MB • Ready to Stamp
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm font-semibold text-gray-700">
                          Drop your final <strong>.PDF</strong> paper here, or{" "}
                          <span className="text-[#0b3370] underline">browse</span>
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          Processed locally in your browser — files are never uploaded to any external server
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={processing}
                    onClick={handleStampPdf}
                    className="btn-primary flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-white font-bold text-sm shadow-md disabled:opacity-60 cursor-pointer"
                  >
                    {processing ? "Processing PDF…" : "Stamp Watermark & Download PDF"}
                  </button>
                  <button
                    type="button"
                    disabled={processing}
                    onClick={handleGenerateCertificate}
                    className="btn-accent flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-[#07214a] font-bold text-sm shadow-md disabled:opacity-60 cursor-pointer"
                  >
                    Download Publication Certificate PDF
                  </button>
                </div>
              </div>

              {/* Live Visual Preview */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                <h3 className="font-bold text-[#07214a] text-sm mb-4 uppercase tracking-wider">
                  Live Stamp Preview (How Your Published Page Will Look)
                </h3>
                <div className="relative bg-white border border-gray-300 rounded-xl shadow-inner mx-auto max-w-[520px] aspect-[1/1.28] p-4 sm:p-6 overflow-hidden flex flex-col justify-between select-none">
                  {/* Top Header Preview */}
                  <div className="flex flex-wrap items-center justify-between gap-1 border-b border-[#d49a1a] pb-2 text-[9px] sm:text-[10px] font-bold text-[#0b3370] z-10">
                    <span>{SITE_CONFIG.shortName} | {volume}, {issue}</span>
                    <span className="font-mono break-all">Paper No: {paperNumber}</span>
                  </div>

                  {/* Watermark Layer */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    {includeLogoWatermark && (
                      <div
                        className="relative w-32 h-32 sm:w-56 sm:h-56"
                        style={{ opacity }}
                      >
                        <Image
                          src={SITE_CONFIG.logoPath}
                          alt="Watermark Preview"
                          fill
                          sizes="224px"
                          className="object-contain"
                        />
                      </div>
                    )}
                    {includeDiagonalText && watermarkText.trim() && (
                      <span
                        className="absolute text-lg sm:text-3xl font-black text-[#0b3370] tracking-wider -rotate-35 whitespace-nowrap"
                        style={{ opacity: Math.min(0.32, opacity + 0.04) }}
                      >
                        {watermarkText}
                      </span>
                    )}
                  </div>

                  {/* Mock Paper Content Lines */}
                  <div className="relative z-10 space-y-3 my-auto py-8 px-2">
                    <p className="text-center font-serif font-bold text-gray-800 text-sm sm:text-base leading-snug">
                      {paperTitle || "Sample Research Paper Title Appears Here"}
                    </p>
                    <p className="text-center text-xs text-gray-500">
                      {authorName || "Corresponding Author Name"}
                    </p>
                    <div className="space-y-2 pt-4">
                      {[100, 96, 92, 98, 84, 95, 90, 72].map((w, idx) => (
                        <div
                          key={idx}
                          className="h-2 bg-gray-200/80 rounded-full"
                          style={{ width: `${w}%` }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Bottom Footer Preview */}
                  <div className="flex items-center justify-between border-t border-[#0b3370]/40 pt-2 text-[9px] text-gray-500 z-10">
                    <span>{SITE_CONFIG.shortName} • Published: {publishDate}</span>
                    <span className="font-semibold text-[#0b3370]">Page 1 of 1</span>
                  </div>
                </div>
              </div>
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

export default function WatermarkPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f4f6f9] text-[#0b3370] font-semibold">
          Loading Watermark &amp; Publication Number Tool…
        </div>
      }
    >
      <WatermarkToolInner />
    </Suspense>
  );
}
