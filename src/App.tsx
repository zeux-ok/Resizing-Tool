import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Image as ImageIcon, PenTool } from 'lucide-react';
import { AssetSpec, EXAM_PRESETS, getExamById } from './data/exams';
import { Header } from './components/Header';
import {
  CustomDimensionState,
  ExamSelector,
  toPixels,
} from './components/ExamSelector';
import { ResizerCard } from './components/ResizerCard';
import { SeoGuideSection } from './components/SeoGuideSection';
import { Footer } from './components/Footer';
import { ProcessedResult } from './utils/imageProcessor';

function readExamIdFromUrl(): string {
  if (typeof window === 'undefined') return EXAM_PRESETS[0].id;
  const params = new URLSearchParams(window.location.search);
  const queryExam = params.get('exam');
  if (queryExam) {
    return getExamById(queryExam).id;
  }
  const hashExam = window.location.hash.replace(/^#/, '').trim();
  if (hashExam && EXAM_PRESETS.some((e) => e.id === hashExam || e.slug === hashExam)) {
    return getExamById(hashExam).id;
  }
  return EXAM_PRESETS[0].id;
}

function updateMetaTag(selector: string, content: string, createAttr?: { attr: 'name' | 'property'; value: string }) {
  let el = document.querySelector<HTMLMetaElement>(selector);
  if (!el && createAttr) {
    el = document.createElement('meta');
    el.setAttribute(createAttr.attr, createAttr.value);
    document.head.appendChild(el);
  }
  if (el) {
    el.setAttribute('content', content);
  }
}

export function App() {
  const [selectedExamId, setSelectedExamId] = useState<string>(() => readExamIdFromUrl());
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>({});
  const [mobileTab, setMobileTab] = useState<'photo' | 'signature'>('photo');
  const [photoReady, setPhotoReady] = useState(false);
  const [signReady, setSignReady] = useState(false);

  const [customConfig, setCustomConfig] = useState<CustomDimensionState>({
    unit: 'px',
    dpi: 200,
    photoWidth: 300,
    photoHeight: 360,
    photoMinKB: 10,
    photoMaxKB: 50,
    signWidth: 240,
    signHeight: 100,
    signMinKB: 5,
    signMaxKB: 30,
  });

  const selectedExam = useMemo(() => getExamById(selectedExamId), [selectedExamId]);

  const activeVariantId =
    selectedExam.variants && selectedExam.variants.length > 0
      ? selectedVariants[selectedExam.id] || selectedExam.variants[0].id
      : null;

  const activeVariant = useMemo(() => {
    if (!selectedExam.variants || !activeVariantId) return null;
    return selectedExam.variants.find((v) => v.id === activeVariantId) || selectedExam.variants[0];
  }, [selectedExam, activeVariantId]);

  const activePhotoSpec: AssetSpec = useMemo(() => {
    if (selectedExam.id === 'custom') {
      const w = toPixels(customConfig.photoWidth, customConfig.unit, customConfig.dpi);
      const h = toPixels(customConfig.photoHeight, customConfig.unit, customConfig.dpi);
      return {
        ...selectedExam.photo,
        width: w,
        height: h,
        minKB: customConfig.photoMinKB,
        maxKB: customConfig.photoMaxKB,
        dpi: customConfig.dpi,
        physicalLabel:
          customConfig.unit === 'cm'
            ? `${customConfig.photoWidth} cm × ${customConfig.photoHeight} cm (${w}×${h} px)`
            : `${w} × ${h} px`,
      };
    }
    return {
      ...selectedExam.photo,
      ...(activeVariant?.photoOverride || {}),
    };
  }, [selectedExam, activeVariant, customConfig]);

  const activeSignatureSpec: AssetSpec = useMemo(() => {
    if (selectedExam.id === 'custom') {
      const w = toPixels(customConfig.signWidth, customConfig.unit, customConfig.dpi);
      const h = toPixels(customConfig.signHeight, customConfig.unit, customConfig.dpi);
      return {
        ...selectedExam.signature,
        width: w,
        height: h,
        minKB: customConfig.signMinKB,
        maxKB: customConfig.signMaxKB,
        dpi: customConfig.dpi,
        physicalLabel:
          customConfig.unit === 'cm'
            ? `${customConfig.signWidth} cm × ${customConfig.signHeight} cm (${w}×${h} px)`
            : `${w} × ${h} px`,
      };
    }
    return {
      ...selectedExam.signature,
      ...(activeVariant?.signatureOverride || {}),
    };
  }, [selectedExam, activeVariant, customConfig]);

  // Select exam and sync URL query parameter (?exam=<slug>)
  const handleSelectExam = useCallback((examId: string) => {
    const preset = getExamById(examId);
    setSelectedExamId(preset.id);

    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('exam', preset.slug);
      url.hash = '';
      window.history.pushState({ exam: preset.slug }, '', url.toString());
    }
  }, []);

  // Listen to browser Back/Forward navigation
  useEffect(() => {
    const onPopState = () => {
      setSelectedExamId(readExamIdFromUrl());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Dynamically sync document.title, meta description, OpenGraph, Canonical, and FAQPage JSON-LD
  useEffect(() => {
    document.title = selectedExam.seoTitle;
    updateMetaTag('meta[name="description"]', selectedExam.seoDescription);
    updateMetaTag('meta[property="og:title"]', selectedExam.seoTitle);
    updateMetaTag('meta[property="og:description"]', selectedExam.seoDescription);
    updateMetaTag('meta[name="twitter:title"]', selectedExam.seoTitle);
    updateMetaTag('meta[name="twitter:description"]', selectedExam.seoDescription);

    // Update or create canonical link and og:url:
    // Root URL without ?exam= keeps a clean homepage canonical; ?exam=<slug> stays self-referencing.
    const hasExamParam = new URLSearchParams(window.location.search).has('exam');
    const baseCanonicalUrl = `${window.location.origin}${window.location.pathname}`;
    const canonicalUrl = hasExamParam
      ? `${baseCanonicalUrl}?exam=${selectedExam.slug}`
      : baseCanonicalUrl;

    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
    updateMetaTag('meta[property="og:url"]', canonicalUrl, { attr: 'property', value: 'og:url' });

    // Inject dynamic FAQPage structured data for the active exam
    const faqSchemaId = 'exam-faq-jsonld';
    let scriptEl = document.getElementById(faqSchemaId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = faqSchemaId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: selectedExam.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    };
    scriptEl.textContent = JSON.stringify(faqSchema);
  }, [selectedExam]);

  const handlePhotoStatus = useCallback((ready: boolean, _res: ProcessedResult | null) => {
    setPhotoReady(ready);
  }, []);

  const handleSignStatus = useCallback((ready: boolean, _res: ProcessedResult | null) => {
    setSignReady(ready);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        onSelectCustom={() => {
          handleSelectExam('custom');
          document.getElementById('resizer-tool')?.scrollIntoView({ behavior: 'smooth' });
        }}
        onGoHome={() => {
          handleSelectExam('ssc');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-6">
        {/* CLS-Safe Ad Space Container below Header */}
        <aside
          aria-label="Advertisement"
          className="mb-6 w-full h-[68px] sm:h-[90px] rounded-xl border border-dashed border-slate-300/90 bg-slate-100/60 flex items-center justify-center"
        >
          {/**
           * ad space
           *
           */}
          <span className="text-xs font-medium text-slate-400 tracking-wide"></span>
        </aside>

        {/* Focused Hero Title */}
        <section id="resizer-tool" className="scroll-mt-20 mb-6">
          <div className="max-w-3xl">
            <h1 className="font-display text-2xl sm:text-3xl lg:text-[34px] font-extrabold tracking-tight text-slate-900 leading-tight [text-wrap:balance]">
              {selectedExam.id === 'custom'
                ? 'Custom Exam Photo & Signature Resizer'
                : `${selectedExam.name} Photo & Signature Resizer`}
            </h1>
            <p className="mt-2 text-sm sm:text-[15px] text-slate-600 leading-relaxed">
              Instant Exam Photo &amp; Signature Resizer — resize to exact pixels and target KB
              range with smart aspect-ratio cropping and optional Name &amp; Date stamp.
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-slate-500">
              <span>100% Browser-Local Privacy</span>
              <span aria-hidden="true">·</span>
              <span>Zero Face Stretching</span>
              <span aria-hidden="true">·</span>
              <span>Exact Binary-Search KB Engine</span>
              <span aria-hidden="true">·</span>
              <span>Instant JPG Download</span>
            </div>
          </div>
        </section>

        {/* Step 1: Searchable Exam Selector & Variant / Custom Config */}
        <div className="mb-6">
          <ExamSelector
            exams={EXAM_PRESETS}
            selectedExam={selectedExam}
            selectedVariantId={activeVariantId}
            customConfig={customConfig}
            onSelectExam={handleSelectExam}
            onSelectVariant={(variantId) =>
              setSelectedVariants((prev) => ({
                ...prev,
                [selectedExam.id]: variantId,
              }))
            }
            onUpdateCustomConfig={setCustomConfig}
          />
        </div>

        {/* Step 2: Mobile Tabs (< lg) + Side-by-Side Dual Workspace (lg+) */}
        <section aria-label="Photo and signature resizer workspace" className="mb-6">
          {/* Mobile-only clean segmented switch between Photo and Signature */}
          <div className="lg:hidden mb-4 p-1 bg-slate-200/80 rounded-xl grid grid-cols-2 gap-1">
            <button
              type="button"
              onClick={() => setMobileTab('photo')}
              className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-display font-bold flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                mobileTab === 'photo'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ImageIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Passport Photo</span>
              {photoReady && (
                <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('signature')}
              className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-display font-bold flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                mobileTab === 'signature'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <PenTool className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Signature</span>
              {signReady && (
                <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
              )}
            </button>
          </div>

          {/* Dual Resizer Grid: Both stay mounted so switching mobile tabs never loses uploaded state */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            <div className={mobileTab === 'photo' ? 'block' : 'hidden lg:block'}>
              <ResizerCard
                kind="photo"
                examShortName={selectedExam.shortName}
                portalName={selectedExam.portalName}
                spec={activePhotoSpec}
                physicalLabel={activePhotoSpec.physicalLabel}
                specNote={activePhotoSpec.note}
                dopRecommended={selectedExam.dopRecommended}
                onStatusChange={handlePhotoStatus}
              />
            </div>

            <div className={mobileTab === 'signature' ? 'block' : 'hidden lg:block'}>
              <ResizerCard
                kind="signature"
                examShortName={selectedExam.shortName}
                portalName={selectedExam.portalName}
                spec={activeSignatureSpec}
                physicalLabel={activeSignatureSpec.physicalLabel}
                specNote={activeSignatureSpec.note}
                onStatusChange={handleSignStatus}
              />
            </div>
          </div>
        </section>

        {/* CLS-Safe Ad Space Container below Download / Resizer Section */}
        <aside
          aria-label="Advertisement"
          className="mb-12 w-full h-[90px] sm:h-[100px] rounded-xl border border-dashed border-slate-300/90 bg-slate-100/60 flex items-center justify-center"
        >
          <span className="text-xs font-medium text-slate-400 tracking-wide">Ad Space</span>
        </aside>

        {/* Dynamic SEO Guide, Official Dimension Table & Exam-Specific FAQs */}
        <SeoGuideSection
          exam={selectedExam}
          activePhotoSpec={activePhotoSpec}
          activeSignatureSpec={activeSignatureSpec}
        />
      </main>

      <Footer
        exams={EXAM_PRESETS}
        selectedExamId={selectedExam.id}
        onSelectExam={handleSelectExam}
      />
    </div>
  );
}

export default App;
