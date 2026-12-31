import { SITE_CONFIG, buildWhatsAppUrl } from "@/lib/siteConfig";

export default function WhatsAppFAB() {
  const url = buildWhatsAppUrl(
    `Hello ${SITE_CONFIG.shortName} Team, I have a query or correction regarding paper submission.`
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="floating-whatsapp w-14 h-14 rounded-full bg-[#25D366] flex items-center justify-center shadow-2xl hover:scale-110 transition-transform"
      aria-label="Chat on WhatsApp"
      title={`Chat with ${SITE_CONFIG.shortName} on WhatsApp`}
    >
      <svg viewBox="0 0 32 32" className="w-8 h-8 fill-white">
        <path d="M16.004 2C8.28 2 2 8.28 2 16.004c0 2.46.64 4.843 1.857 6.94L2 30l7.268-1.848A13.963 13.963 0 0016.004 30C23.72 30 30 23.72 30 16.004 30 8.28 23.72 2 16.004 2zm0 25.44a11.4 11.4 0 01-5.81-1.588l-.416-.246-4.313 1.098 1.118-4.187-.27-.43A11.39 11.39 0 014.56 16.004c0-6.32 5.124-11.444 11.444-11.444S27.44 9.684 27.44 16.004 22.324 27.44 16.004 27.44zm6.272-8.57c-.344-.172-2.035-1.004-2.35-1.118-.316-.116-.547-.172-.777.172-.23.344-.89 1.118-1.09 1.348-.2.23-.403.258-.747.086-.344-.172-1.452-.536-2.766-1.708-1.022-.91-1.71-2.037-1.912-2.38-.2-.345-.022-.53.15-.702.155-.154.344-.402.516-.603.172-.2.23-.344.344-.573.116-.23.058-.43-.028-.602-.086-.172-.777-1.875-1.063-2.565-.28-.675-.566-.582-.778-.594-.2-.01-.43-.01-.66-.01-.23 0-.603.087-.92.43-.315.344-1.205 1.176-1.205 2.867 0 1.69 1.235 3.323 1.407 3.552.172.23 2.43 3.71 5.89 5.203.823.355 1.465.567 1.965.726.826.264 1.578.226 2.173.137.663-.098 2.035-.832 2.322-1.635.287-.802.287-1.49.2-1.635-.085-.143-.315-.23-.66-.402z" />
      </svg>
    </a>
  );
}
