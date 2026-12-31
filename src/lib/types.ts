export type PaperStatus =
  | "submitted"
  | "under_review"
  | "revision_needed"
  | "accepted"
  | "published"
  | "rejected";

export interface AuthorInfo {
  name: string;
  designation: string;
  institution: string;
  phone: string;
  email: string;
}

export interface PaperRecord {
  id: string;
  tracking_id: string;
  publication_number: string | null;
  title: string;
  abstract: string;
  keywords: string;
  research_type: string;
  research_area: string;
  author_category: string;
  country_code: string;
  num_authors: number;
  authors: AuthorInfo[];
  primary_author_name: string;
  primary_author_email: string;
  primary_author_phone: string;
  primary_institution: string | null;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  notify_via: "both" | "email" | "whatsapp";
  reference_code: string | null;
  editor_message: string | null;
  manuscript_path: string | null;
  manuscript_filename: string | null;
  status: PaperStatus;
  correction_note: string | null;
  volume: string | null;
  issue: string | null;
  published_date: string | null;
  published_pdf_path: string | null;
  published_pdf_url: string | null;
  certificate_pdf_path: string | null;
  certificate_pdf_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface PublishedPaperPublic {
  id: string;
  tracking_id: string;
  publication_number: string | null;
  title: string;
  abstract: string;
  keywords: string;
  research_type: string;
  research_area: string;
  author_names: string[];
  primary_author_name: string;
  primary_institution: string | null;
  volume: string | null;
  issue: string | null;
  published_date: string | null;
  published_pdf_url: string | null;
  certificate_pdf_url: string | null;
  created_at: string;
}

export interface PaperStatusPublic {
  tracking_id: string;
  publication_number: string | null;
  title: string;
  research_area: string;
  research_type: string;
  primary_author_name: string;
  primary_institution: string | null;
  status: PaperStatus;
  correction_note: string | null;
  volume: string | null;
  issue: string | null;
  published_date: string | null;
  published_pdf_url: string | null;
  certificate_pdf_url: string | null;
  created_at: string;
  updated_at: string;
}

export const STATUS_META: Record<
  PaperStatus,
  { label: string; colorClass: string; stepIndex: number; desc: string }
> = {
  submitted: {
    label: "Submitted",
    colorClass: "bg-blue-100 text-[#0b3370] border-blue-200",
    stepIndex: 0,
    desc: "Manuscript received and waiting for initial editorial screening.",
  },
  under_review: {
    label: "Under Review",
    colorClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
    stepIndex: 1,
    desc: "Your paper is currently undergoing peer review by the editorial board.",
  },
  revision_needed: {
    label: "Correction Needed (गलतियाँ)",
    colorClass: "bg-amber-100 text-amber-800 border-amber-300",
    stepIndex: 1,
    desc: "Please review the editorial correction notes below and reply via Email / WhatsApp.",
  },
  accepted: {
    label: "Accepted",
    colorClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    stepIndex: 2,
    desc: "Congratulations! Your paper has been accepted and is queued for publication.",
  },
  published: {
    label: "Published",
    colorClass: "bg-green-600 text-white border-green-700",
    stepIndex: 3,
    desc: "Your paper is live with its official AIJMR watermark & publication number.",
  },
  rejected: {
    label: "Rejected",
    colorClass: "bg-red-100 text-red-700 border-red-200",
    stepIndex: -1,
    desc: "Unfortunately, this manuscript could not be accepted in its current form.",
  },
};
