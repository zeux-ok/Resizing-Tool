import React, { useState } from 'react';
import { ExamPreset } from '../data/exams';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  exams: ExamPreset[];
  selectedExamId: string;
  onSelectExam: (examId: string) => void;
}

type ModalType = 'about' | 'privacy' | 'contact' | null;

export const Footer: React.FC<FooterProps> = ({ exams, selectedExamId, onSelectExam }) => {
  const [modal, setModal] = useState<ModalType>(null);

  return (
    <footer className="bg-white border-t border-slate-200 mt-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-8 border-b border-slate-100">
          <div className="lg:col-span-4 space-y-2.5">
            <div className="flex items-center gap-2">
              <BrandLogo className="w-7 h-7 shrink-0" />
              <span className="font-display text-base font-extrabold text-slate-900">ExamPhotoKit</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Free client-side photo &amp; signature resizer for Indian exams. All processing runs
              100% in your browser—your photos are never uploaded to any server.
            </p>
          </div>

          <div className="lg:col-span-8">
            <h2 className="font-display text-sm font-bold text-slate-900 mb-3">
              Quick-Jump Indian Exam Resizer Directory
            </h2>
            <nav className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {exams.map((exam) => (
                <a
                  key={exam.id}
                  href={`?exam=${exam.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectExam(exam.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`block py-1 text-sm ${
                    exam.id === selectedExamId ? 'font-semibold text-emerald-700' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span className="block hover:underline">{exam.name}</span>
                  <span className="block text-[11px] text-slate-400">
                    {exam.id === 'custom' ? 'Custom px/cm & KB' : `${exam.photo.width}×${exam.photo.height} · ${exam.photo.minKB}–${exam.photo.maxKB}KB`}
                  </span>
                </a>
              ))}
            </nav>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} ExamPhotoKit. Free utility for Indian exam portals.</p>
          <div className="flex items-center gap-4 font-medium text-slate-600">
            <button type="button" onClick={() => setModal('about')} className="hover:text-emerald-700">About Us</button>
            <span>|</span>
            <button type="button" onClick={() => setModal('privacy')} className="hover:text-emerald-700">Privacy Policy</button>
            <span>|</span>
            <button type="button" onClick={() => setModal('contact')} className="hover:text-emerald-700">Contact Us</button>
          </div>
        </div>
      </div>

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4" onClick={() => setModal(null)}>
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-5 space-y-4 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900">
                {modal === 'about' ? 'About ExamPhotoKit' : modal === 'privacy' ? 'Privacy Policy' : 'Contact Us'}
              </h3>
              <button type="button" onClick={() => setModal(null)} className="text-slate-400 hover:text-slate-700 px-2">✕</button>
            </div>

            <div className="text-sm text-slate-600 space-y-2.5 leading-relaxed">
              {modal === 'about' && (
                <p>
                  ExamPhotoKit is a free browser-based utility built for Indian competitive exam
                  aspirants (SSC, UPSC, IBPS, RRB, WBPSC, PAN Card, NTA). All resizing and KB
                  compression happen locally on your device for instant speed and complete privacy.
                </p>
              )}
              {modal === 'privacy' && (
                <p>
                  <strong>Zero Server Uploads:</strong> Your photos and signatures are processed
                  100% inside your browser and are never uploaded or stored on any server. To keep
                  this tool free, we may use standard analytics and third-party ad networks (such as
                  Google AdSense or partner networks) that use cookies to display relevant ads.
                </p>
              )}
              {modal === 'contact' && (
                <p>
                  For support, bug reports, or new exam preset requests, email us at{' '}
                  <strong className="text-slate-900">techyzeuxfounder@gmail.com</strong>. Note: We are an
                  independent utility tool and are not affiliated with any government exam board.
                </p>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button type="button" onClick={() => setModal(null)} className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-slate-900 text-white">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
};
