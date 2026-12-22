import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AssetSpec, ExamPreset } from '../data/exams';

interface SeoGuideSectionProps {
  exam: ExamPreset;
  activePhotoSpec: AssetSpec;
  activeSignatureSpec: AssetSpec;
}

export const SeoGuideSection: React.FC<SeoGuideSectionProps> = ({
  exam,
  activePhotoSpec,
  activeSignatureSpec,
}) => {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  return (
    <article
      aria-label={`${exam.name} official photo and signature guide`}
      className="space-y-10 sm:space-y-12"
    >
      {/* Official Dimensions Table */}
      <section id="dimensions-table" className="scroll-mt-20">
        <div className="mb-4">
          <p className="text-xs font-semibold text-emerald-700 mb-1">
            Official Specifications · {exam.category}
          </p>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            {exam.name} Photo &amp; Signature Dimension Table
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Verified upload parameters for {exam.fullName}.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                  <th className="py-3.5 px-4 sm:px-5">Requirement</th>
                  <th className="py-3.5 px-4 sm:px-5">Passport Photo</th>
                  <th className="py-3.5 px-4 sm:px-5">Scanned Signature</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                <tr className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4 sm:px-5 font-medium text-slate-700">
                    Exact Width × Height
                  </td>
                  <td className="py-3.5 px-4 sm:px-5 font-mono-tabular font-semibold text-slate-900">
                    {activePhotoSpec.width} × {activePhotoSpec.height} px
                  </td>
                  <td className="py-3.5 px-4 sm:px-5 font-mono-tabular font-semibold text-slate-900">
                    {activeSignatureSpec.width} × {activeSignatureSpec.height} px
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4 sm:px-5 font-medium text-slate-700">
                    Physical / Print Size
                  </td>
                  <td className="py-3.5 px-4 sm:px-5 text-slate-700 tabular-nums">
                    {activePhotoSpec.physicalLabel}
                  </td>
                  <td className="py-3.5 px-4 sm:px-5 text-slate-700 tabular-nums">
                    {activeSignatureSpec.physicalLabel}
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4 sm:px-5 font-medium text-slate-700">
                    Min – Max File Size
                  </td>
                  <td className="py-3.5 px-4 sm:px-5 font-mono-tabular font-semibold text-emerald-700">
                    {activePhotoSpec.minKB} KB – {activePhotoSpec.maxKB} KB
                  </td>
                  <td className="py-3.5 px-4 sm:px-5 font-mono-tabular font-semibold text-emerald-700">
                    {activeSignatureSpec.minKB} KB – {activeSignatureSpec.maxKB} KB
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4 sm:px-5 font-medium text-slate-700">
                    Format &amp; DPI
                  </td>
                  <td className="py-3.5 px-4 sm:px-5 font-mono-tabular text-slate-700">
                    {activePhotoSpec.format} / JPEG · {activePhotoSpec.dpi || 200} DPI
                  </td>
                  <td className="py-3.5 px-4 sm:px-5 font-mono-tabular text-slate-700">
                    {activeSignatureSpec.format} / JPEG · {activeSignatureSpec.dpi || 200} DPI
                  </td>
                </tr>
                <tr className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3.5 px-4 sm:px-5 font-medium text-slate-700 align-top">
                    Portal Guidelines
                  </td>
                  <td className="py-3.5 px-4 sm:px-5 text-slate-600 text-xs sm:text-sm leading-relaxed">
                    {activePhotoSpec.note}
                  </td>
                  <td className="py-3.5 px-4 sm:px-5 text-slate-600 text-xs sm:text-sm leading-relaxed">
                    {activeSignatureSpec.note}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 300-word Editorial Guide + Step-by-Step Instructions */}
      <section
        id="how-to-resize"
        className="scroll-mt-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
            {exam.guideHeading}
          </h2>
          {exam.guideParagraphs.map((para, idx) => (
            <p key={idx} className="text-[15px] text-slate-600 leading-7">
              {para}
            </p>
          ))}
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
          <h3 className="font-display text-base sm:text-lg font-bold text-slate-900 mb-4">
            How to Resize for {exam.shortName} Without Losing Clarity
          </h3>
          <ol className="space-y-3.5">
            {exam.stepByStep.map((step, index) => (
              <li key={index} className="flex items-start gap-3 text-sm text-slate-600 leading-relaxed">
                <span className="font-mono-tabular text-xs font-bold text-slate-900 bg-slate-100 border border-slate-200 w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Exam-Specific FAQ Accordion */}
      <section id="exam-faqs" className="scroll-mt-20">
        <div className="mb-4">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Frequently Asked Questions — {exam.name}
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Common {exam.portalName} upload errors and how to solve them immediately.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 overflow-hidden">
          {exam.faqs.map((faq, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={faq.question}>
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full min-h-[52px] px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-600"
                >
                  <span className="font-display text-sm sm:text-[15px] font-semibold text-slate-900">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-slate-900' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-slate-600 leading-relaxed">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </article>
  );
};
