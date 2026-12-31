import { PDFDocument, rgb, StandardFonts, degrees } from "pdf-lib";
import { SITE_CONFIG } from "@/lib/siteConfig";

export interface WatermarkOptions {
  paperNumber: string;
  volume: string;
  issue: string;
  publishDate: string;
  watermarkText?: string;
  opacity?: number;
  includeLogoWatermark?: boolean;
  includeDiagonalText?: boolean;
}

export interface CertificateOptions {
  paperNumber: string;
  paperTitle: string;
  authorName: string;
  institution?: string;
  volume: string;
  issue: string;
  publishDate: string;
}

export function generatePublicationNumber(
  year: string = SITE_CONFIG.year,
  vol: string = SITE_CONFIG.volume,
  issue: string = SITE_CONFIG.issue,
  seq?: number
): string {
  const v = vol.replace(/[^0-9]/g, "") || "11";
  const iss = (issue.replace(/[^0-9]/g, "") || "5").padStart(2, "0");
  const num = seq ?? Math.floor(1000 + Math.random() * 9000);
  return `${SITE_CONFIG.shortName}-${year}-V${v}-I${iss}-${String(num).padStart(4, "0")}`;
}

async function fetchLogoBytes(): Promise<ArrayBuffer | null> {
  try {
    const res = await fetch(SITE_CONFIG.logoPath);
    if (!res.ok) return null;
    return await res.arrayBuffer();
  } catch {
    return null;
  }
}

export async function stampWatermarkOnPdf(
  inputBytes: ArrayBuffer,
  options: WatermarkOptions
): Promise<{ bytes: Uint8Array; pageCount: number }> {
  const pdfDoc = await PDFDocument.load(inputBytes);
  const helvetica = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const opacity = options.opacity ?? 0.14;
  const includeLogo = options.includeLogoWatermark ?? true;
  const includeText = options.includeDiagonalText ?? true;
  const wmText = options.watermarkText ?? `${SITE_CONFIG.shortName} • PUBLISHED`;

  let logoImage = null;
  if (includeLogo) {
    const logoBytes = await fetchLogoBytes();
    if (logoBytes) {
      logoImage = await pdfDoc.embedJpg(logoBytes);
    }
  }

  const pages = pdfDoc.getPages();
  const totalPages = pages.length;
  const navyColor = rgb(0.043, 0.2, 0.439);
  const goldColor = rgb(0.831, 0.604, 0.102);
  const mutedColor = rgb(0.35, 0.4, 0.48);

  pages.forEach((page, idx) => {
    const { width, height } = page.getSize();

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

    if (includeText && wmText.trim()) {
      const wmFontSize = Math.max(24, Math.min(48, width * 0.068));
      const wmWidth = helveticaBold.widthOfTextAtSize(wmText.trim(), wmFontSize);
      page.drawText(wmText.trim(), {
        x: width / 2 - wmWidth * 0.34,
        y: height / 2 - wmWidth * 0.25,
        size: wmFontSize,
        font: helveticaBold,
        color: navyColor,
        opacity: Math.max(0.04, Math.min(0.3, opacity)),
        rotate: degrees(38),
      });
    }

    // Header strip with publication number
    const headerY = height - 22;
    page.drawLine({
      start: { x: 28, y: headerY - 6 },
      end: { x: width - 28, y: headerY - 6 },
      thickness: 0.75,
      color: goldColor,
    });

    page.drawText(`${SITE_CONFIG.shortName} | ${options.volume}, ${options.issue}`, {
      x: 28,
      y: headerY,
      size: 8,
      font: helveticaBold,
      color: navyColor,
    });

    const pubText = `Paper No: ${options.paperNumber.trim()}`;
    const pubTextWidth = helveticaBold.widthOfTextAtSize(pubText, 8);
    page.drawText(pubText, {
      x: width - 28 - pubTextWidth,
      y: headerY,
      size: 8,
      font: helveticaBold,
      color: navyColor,
    });

    // Footer strip
    const footerY = 16;
    page.drawLine({
      start: { x: 28, y: footerY + 12 },
      end: { x: width - 28, y: footerY + 12 },
      thickness: 0.6,
      color: navyColor,
      opacity: 0.5,
    });

    page.drawText(`${SITE_CONFIG.fullName} | Published: ${options.publishDate}`, {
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

  const bytes = await pdfDoc.save();
  return { bytes, pageCount: totalPages };
}

export async function generateCertificatePdf(
  options: CertificateOptions
): Promise<Uint8Array> {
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
    page.drawImage(logoImg, {
      x: (width - 280) / 2,
      y: (height - 280) / 2 - 10,
      width: 280,
      height: 280,
      opacity: 0.08,
    });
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

  const numText = `Publication No: ${options.paperNumber.trim()}`;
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
  drawCentered(options.authorName.trim() || "Corresponding Author", height - 332, 22, timesBold, navyDark);
  if (options.institution?.trim()) {
    drawCentered(options.institution.trim(), height - 352, 11, helvetica, muted);
  }

  drawCentered("has successfully published a research paper titled", height - 384, 11.5, helvetica, muted);

  const displayTitle = `"${options.paperTitle.trim() || "Multidisciplinary Research Manuscript"}"`;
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
    `in ${SITE_CONFIG.shortName} (${options.volume}, ${options.issue}) — Published on ${options.publishDate}`,
    height - 472,
    11,
    helvetica,
    navy
  );

  page.drawLine({ start: { x: 80, y: 84 }, end: { x: 250, y: 84 }, thickness: 1, color: muted });
  page.drawText("Publication Desk", { x: 120, y: 68, size: 10, font: helveticaBold, color: navyDark });
  page.drawText(`Date: ${options.publishDate}`, { x: 124, y: 54, size: 9, font: helvetica, color: muted });

  page.drawLine({ start: { x: width - 250, y: 84 }, end: { x: width - 80, y: 84 }, thickness: 1, color: muted });
  page.drawText("Editor-in-Chief", { x: width - 204, y: 68, size: 10, font: helveticaBold, color: navyDark });
  page.drawText(SITE_CONFIG.shortName, { x: width - 183, y: 54, size: 9, font: helvetica, color: gold });

  return pdfDoc.save();
}

export function triggerPdfDownload(bytes: Uint8Array, filename: string): void {
  const blob = new Blob([bytes as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
