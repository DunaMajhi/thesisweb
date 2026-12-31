const steps = [
  {
    num: "01",
    title: "Submit via Docs Form",
    desc: "Submit your .doc/.docx manuscript through our online submission portal or the linked Google Docs Form.",
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
      </svg>
    ),
  },
  {
    num: "02",
    title: "Email / WhatsApp Alerts",
    desc: "Receive journal updates, review status, and any required corrections (गलतियाँ) directly via Email or WhatsApp.",
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
      </svg>
    ),
  },
  {
    num: "03",
    title: "Correction & Payment",
    desc: "Resolve any suggested corrections from the editorial team and complete the affordable publication fee.",
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
  },
  {
    num: "04",
    title: "Publish, Watermark & No.",
    desc: "Paper is published with an official AIJMR watermark, unique publication number, and downloadable certificate.",
    icon: (
      <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    ),
  },
];

export default function PublicationProcedure() {
  return (
    <section className="py-8" id="procedure">
      <div className="mb-6">
        <h2 className="section-title text-2xl font-bold text-[#07214a]">Publication Procedure</h2>
        <p className="text-gray-500 text-sm mt-3">
          Simple 4-step workflow — from Docs submission to watermarked published paper
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {steps.map((step, i) => (
          <div
            key={i}
            className="relative bg-white border border-gray-200 rounded-2xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-shadow group"
          >
            {/* Connector line */}
            {i < steps.length - 1 && (
              <div className="hidden lg:block absolute top-10 -right-3 w-6 h-0.5 bg-gradient-to-r from-[#d49a1a] to-[#0b3370] z-10" />
            )}

            {/* Step number background */}
            <div className="absolute top-3 right-4 text-5xl sm:text-6xl font-black text-blue-50 leading-none select-none">
              {step.num}
            </div>

            {/* Icon circle */}
            <div className="step-icon relative z-10 w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center text-white shadow-lg mb-4 group-hover:scale-110 transition-transform">
              {step.icon}
            </div>

            {/* Content */}
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-bold text-[#0b3370] bg-blue-50 px-2.5 py-0.5 rounded-full">
                  Step {step.num}
                </span>
              </div>
              <h3 className="font-bold text-[#07214a] mb-2">{step.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
