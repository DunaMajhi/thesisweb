export const SITE_CONFIG = {
  shortName: "AIJMR",
  fullName: "Arvika International Journal and Multidisciplinary Research",
  tagline: "Research for Better Education",
  logoPath: "/aijmr-logo.jpg",

  // Replace these with your official contact details & Google Form link




  email: "arvindyadav25778@gmail.com",
  phoneDisplay: "+91 98279 71759",
  whatsappNumber: "919827971759", // digits only, with country code
  addressLine1: "Bilaspur,",
  addressLine2: "Chhatisgarh – 495009, India",






  // Optional external Google Docs / Google Form URL for document submission.
  // Replace with your live Google Form link (e.g. "https://docs.google.com/forms/d/e/.../viewform").
  googleFormUrl: "https://docs.google.com/forms/",

  // Journal metadata
  issn: "XXXX-XXXX",
  eIssn: "XXXX-XXXX",
  volume: "Vol. 11",
  issue: "Issue 5",
  issuePeriod: "Nov – Dec 2026",
  year: "2026",
  indianFee: "₹599",
  foreignFee: "$40",
} as const;

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${SITE_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoUrl(subject: string, body: string): string {
  return `mailto:${SITE_CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
