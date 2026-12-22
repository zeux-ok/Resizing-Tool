import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X, Check } from 'lucide-react';
import { ExamPreset } from '../data/exams';

export type CustomUnit = 'px' | 'cm';

export interface CustomDimensionState {
  unit: CustomUnit;
  dpi: number;
  photoWidth: number;
  photoHeight: number;
  photoMinKB: number;
  photoMaxKB: number;
  signWidth: number;
  signHeight: number;
  signMinKB: number;
  signMaxKB: number;
}

interface ExamSelectorProps {
  exams: ExamPreset[];
  selectedExam: ExamPreset;
  selectedVariantId: string | null;
  customConfig: CustomDimensionState;
  onSelectExam: (examId: string) => void;
  onSelectVariant: (variantId: string) => void;
  onUpdateCustomConfig: (next: CustomDimensionState) => void;
}

export function toPixels(val: number, unit: CustomUnit, dpi: number): number {
  if (!Number.isFinite(val) || val <= 0) return 100;
  if (unit === 'cm') {
    return Math.max(40, Math.min(2000, Math.round((val / 2.54) * dpi)));
  }
  return Math.max(40, Math.min(2000, Math.round(val)));
}

export const ExamSelector: React.FC<ExamSelectorProps> = ({
  exams,
  selectedExam,
  selectedVariantId,
  customConfig,
  onSelectExam,
  onSelectVariant,
  onUpdateCustomConfig,
}) => {
  const [query, setQuery] = useState('');

  const filteredExams = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return exams;
    return exams.filter((exam) => {
      const hay = `${exam.name} ${exam.fullName} ${exam.category} ${exam.searchKeywords.join(' ')}`.toLowerCase();
      return hay.includes(trimmed);
    });
  }, [exams, query]);

  const handleUnitChange = (newUnit: CustomUnit) => {
    if (newUnit === customConfig.unit) return;
    const { dpi } = customConfig;
    const convert = (v: number) =>
      newUnit === 'cm'
        ? Number(((v / dpi) * 2.54).toFixed(1))
        : Math.round((v / 2.54) * dpi);

    onUpdateCustomConfig({
      ...customConfig,
      unit: newUnit,
      photoWidth: convert(customConfig.photoWidth),
      photoHeight: convert(customConfig.photoHeight),
      signWidth: convert(customConfig.signWidth),
      signHeight: convert(customConfig.signHeight),
    });
  };

  const photoPxW = toPixels(customConfig.photoWidth, customConfig.unit, customConfig.dpi);
  const photoPxH = toPixels(customConfig.photoHeight, customConfig.unit, customConfig.dpi);
  const signPxW = toPixels(customConfig.signWidth, customConfig.unit, customConfig.dpi);
  const signPxH = toPixels(customConfig.signHeight, customConfig.unit, customConfig.dpi);

  return (
    <section
      aria-label="Select exam preset"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6"
    >
      {/* Top row: Heading + Search bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div>
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900">
            1. Choose Your Exam or Form
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Instant dimensions &amp; KB limits for major Indian government and entrance portals
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search SSC, WBCS, NEET, PAN..."
            aria-label="Search exam preset"
            className="w-full min-h-[44px] pl-10 pr-9 py-2 text-sm bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/15 transition-colors"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear exam search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Exam Preset Grid */}
      {filteredExams.length === 0 ? (
        <div className="py-8 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/70">
          <p className="text-sm text-slate-600">
            No exam matched <span className="font-semibold text-slate-900">&ldquo;{query}&rdquo;</span>.
          </p>
          <div className="mt-3 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setQuery('')}
              className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Show All Exams
            </button>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                onSelectExam('custom');
              }}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 cursor-pointer"
            >
              Use Custom Size Mode
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          {filteredExams.map((exam) => {
            const isSelected = exam.id === selectedExam.id;
            return (
              <button
                key={exam.id}
                type="button"
                onClick={() => onSelectExam(exam.id)}
                aria-pressed={isSelected}
                className={`group text-left p-3 sm:p-3.5 rounded-xl border transition-all cursor-pointer min-h-[72px] flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                  isSelected
                    ? 'bg-slate-900 border-slate-900 text-white shadow-sm'
                    : 'bg-white border-slate-200 text-slate-900 hover:border-slate-400 hover:bg-slate-50/70'
                }`}
              >
                <div className="flex items-start justify-between gap-2 w-full">
                  <span
                    className={`font-display text-sm font-bold leading-snug ${
                      isSelected ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {exam.name}
                  </span>
                  {isSelected && (
                    <Check
                      className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div
                  className={`mt-1.5 text-[11px] font-mono-tabular truncate ${
                    isSelected ? 'text-slate-300' : 'text-slate-500'
                  }`}
                >
                  {exam.id === 'custom'
                    ? 'Any px/cm · Custom KB'
                    : `${exam.photo.width}×${exam.photo.height} · ${exam.photo.minKB}–${exam.photo.maxKB}KB`}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Optional Portal Variant Bar (e.g., UPSC 350-550px or PAN NSDL vs UTI) */}
      {selectedExam.variants && selectedExam.variants.length > 0 && (
        <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs font-semibold text-slate-700 shrink-0">
            Select {selectedExam.shortName} Portal Variant:
          </div>
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
            {selectedExam.variants.map((variant) => {
              const active = (selectedVariantId || selectedExam.variants![0].id) === variant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => onSelectVariant(variant.id)}
                  className={`px-3 py-2 text-xs font-semibold rounded-lg transition-all whitespace-nowrap cursor-pointer min-h-[36px] ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {variant.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Custom Size Mode Configuration Bar */}
      {selectedExam.id === 'custom' && (
        <div className="mt-4 pt-4 border-t border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <SlidersHorizontal className="w-4 h-4 text-blue-600" aria-hidden="true" />
              <span>Custom Target Dimensions &amp; KB Limits</span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Unit toggle */}
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(['px', 'cm'] as CustomUnit[]).map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => handleUnitChange(u)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                      customConfig.unit === u
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {u === 'px' ? 'Pixels (px)' : 'Centimeters (cm)'}
                  </button>
                ))}
              </div>

              {/* DPI selector when cm */}
              {customConfig.unit === 'cm' && (
                <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <span>DPI:</span>
                  <select
                    value={customConfig.dpi}
                    onChange={(e) =>
                      onUpdateCustomConfig({
                        ...customConfig,
                        dpi: Number(e.target.value),
                      })
                    }
                    className="px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    <option value={100}>100 DPI</option>
                    <option value={200}>200 DPI (Standard)</option>
                    <option value={300}>300 DPI (High)</option>
                  </select>
                </label>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Custom Photo inputs */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold text-slate-800">Passport Photo Target</span>
                <span className="text-xs font-mono-tabular text-slate-500">
                  Output: {photoPxW} × {photoPxH} px
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <label className="block">
                  <span className="block text-[11px] font-medium text-slate-500 mb-1">
                    Width ({customConfig.unit})
                  </span>
                  <input
                    type="number"
                    step={customConfig.unit === 'cm' ? '0.1' : '1'}
                    min={customConfig.unit === 'cm' ? 0.5 : 40}
                    max={customConfig.unit === 'cm' ? 25 : 2000}
                    value={customConfig.photoWidth}
                    onChange={(e) =>
                      onUpdateCustomConfig({
                        ...customConfig,
                        photoWidth: Math.max(0.5, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full min-h-[40px] px-2.5 py-1.5 text-sm font-mono-tabular bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="block text-[11px] font-medium text-slate-500 mb-1">
                    Height ({customConfig.unit})
                  </span>
                  <input
                    type="number"
                    step={customConfig.unit === 'cm' ? '0.1' : '1'}
                    min={customConfig.unit === 'cm' ? 0.5 : 40}
                    max={customConfig.unit === 'cm' ? 25 : 2000}
                    value={customConfig.photoHeight}
                    onChange={(e) =>
                      onUpdateCustomConfig({
                        ...customConfig,
                        photoHeight: Math.max(0.5, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full min-h-[40px] px-2.5 py-1.5 text-sm font-mono-tabular bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="block text-[11px] font-medium text-slate-500 mb-1">Min KB</span>
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    value={customConfig.photoMinKB}
                    onChange={(e) => {
                      const v = Math.max(1, Number(e.target.value) || 1);
                      onUpdateCustomConfig({
                        ...customConfig,
                        photoMinKB: v,
                        photoMaxKB: Math.max(v + 5, customConfig.photoMaxKB),
                      });
                    }}
                    className="w-full min-h-[40px] px-2.5 py-1.5 text-sm font-mono-tabular bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="block text-[11px] font-medium text-slate-500 mb-1">Max KB</span>
                  <input
                    type="number"
                    min={5}
                    max={2000}
                    value={customConfig.photoMaxKB}
                    onChange={(e) =>
                      onUpdateCustomConfig({
                        ...customConfig,
                        photoMaxKB: Math.max(customConfig.photoMinKB + 2, Number(e.target.value) || 10),
                      })
                    }
                    className="w-full min-h-[40px] px-2.5 py-1.5 text-sm font-mono-tabular bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </label>
              </div>
            </div>

            {/* Custom Signature inputs */}
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold text-slate-800">Signature Target</span>
                <span className="text-xs font-mono-tabular text-slate-500">
                  Output: {signPxW} × {signPxH} px
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <label className="block">
                  <span className="block text-[11px] font-medium text-slate-500 mb-1">
                    Width ({customConfig.unit})
                  </span>
                  <input
                    type="number"
                    step={customConfig.unit === 'cm' ? '0.1' : '1'}
                    min={customConfig.unit === 'cm' ? 0.5 : 40}
                    max={customConfig.unit === 'cm' ? 25 : 2000}
                    value={customConfig.signWidth}
                    onChange={(e) =>
                      onUpdateCustomConfig({
                        ...customConfig,
                        signWidth: Math.max(0.5, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full min-h-[40px] px-2.5 py-1.5 text-sm font-mono-tabular bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="block text-[11px] font-medium text-slate-500 mb-1">
                    Height ({customConfig.unit})
                  </span>
                  <input
                    type="number"
                    step={customConfig.unit === 'cm' ? '0.1' : '1'}
                    min={customConfig.unit === 'cm' ? 0.5 : 40}
                    max={customConfig.unit === 'cm' ? 25 : 2000}
                    value={customConfig.signHeight}
                    onChange={(e) =>
                      onUpdateCustomConfig({
                        ...customConfig,
                        signHeight: Math.max(0.5, Number(e.target.value) || 0),
                      })
                    }
                    className="w-full min-h-[40px] px-2.5 py-1.5 text-sm font-mono-tabular bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="block text-[11px] font-medium text-slate-500 mb-1">Min KB</span>
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    value={customConfig.signMinKB}
                    onChange={(e) => {
                      const v = Math.max(1, Number(e.target.value) || 1);
                      onUpdateCustomConfig({
                        ...customConfig,
                        signMinKB: v,
                        signMaxKB: Math.max(v + 5, customConfig.signMaxKB),
                      });
                    }}
                    className="w-full min-h-[40px] px-2.5 py-1.5 text-sm font-mono-tabular bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="block text-[11px] font-medium text-slate-500 mb-1">Max KB</span>
                  <input
                    type="number"
                    min={3}
                    max={2000}
                    value={customConfig.signMaxKB}
                    onChange={(e) =>
                      onUpdateCustomConfig({
                        ...customConfig,
                        signMaxKB: Math.max(customConfig.signMinKB + 2, Number(e.target.value) || 10),
                      })
                    }
                    className="w-full min-h-[40px] px-2.5 py-1.5 text-sm font-mono-tabular bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
