import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Upload,
  Download,
  RotateCw,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  CheckCircle2,
  AlertTriangle,
  Move,
  RefreshCw,
  Calendar,
  Sparkles,
  Image as ImageIcon,
  PenTool,
} from 'lucide-react';
import {
  CropTransform,
  DEFAULT_TRANSFORM,
  DopSettings,
  ProcessedResult,
  TargetSpec,
  generateSamplePhotoUrl,
  generateSampleSignatureUrl,
  processAndCompressImage,
  renderResizedCanvas,
} from '../utils/imageProcessor';

interface ResizerCardProps {
  kind: 'photo' | 'signature';
  examShortName: string;
  portalName: string;
  spec: TargetSpec;
  physicalLabel: string;
  specNote: string;
  dopRecommended?: boolean;
  onStatusChange?: (ready: boolean, result: ProcessedResult | null) => void;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const ResizerCard: React.FC<ResizerCardProps> = ({
  kind,
  examShortName,
  portalName,
  spec,
  physicalLabel,
  specNote,
  dopRecommended = false,
  onStatusChange,
}) => {
  const isPhoto = kind === 'photo';
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const prevBlobUrlRef = useRef<string | null>(null);

  const [hasImage, setHasImage] = useState(false);
  const [imageVersion, setImageVersion] = useState(0);
  const [fileName, setFileName] = useState<string>('');
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [transform, setTransform] = useState<CropTransform>(() => ({
    ...DEFAULT_TRANSFORM,
    // Signatures in square boxes (like UPSC 400x400) benefit immediately from Fit with White Background
    fitWithWhiteBg: !isPhoto && spec.width === spec.height,
  }));

  const [dop, setDop] = useState<DopSettings>({
    enabled: false,
    name: '',
    date: getTodayIso(),
  });

  const [showGuide, setShowGuide] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<ProcessedResult | null>(null);

  // Pointer drag state for panning
  const dragStateRef = useRef<{
    active: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    originPanX: number;
    originPanY: number;
    boxWidth: number;
    boxHeight: number;
  } | null>(null);

  // Auto-toggle Fit with White Background when switching signature into square presets (e.g. UPSC)
  useEffect(() => {
    if (!isPhoto && spec.width === spec.height) {
      setTransform((prev) => ({ ...prev, fitWithWhiteBg: true }));
    }
  }, [isPhoto, spec.width, spec.height]);

  // Cleanup object URL on unmount
  useEffect(() => {
    return () => {
      if (prevBlobUrlRef.current) {
        URL.revokeObjectURL(prevBlobUrlRef.current);
      }
    };
  }, []);

  const loadImageFromSource = useCallback((src: string, label: string) => {
    setUploadError(null);
    const img = new Image();
    img.onload = () => {
      loadedImageRef.current = img;
      setHasImage(true);
      setFileName(label);
      setTransform((prev) => ({
        ...DEFAULT_TRANSFORM,
        fitWithWhiteBg: !isPhoto && spec.width === spec.height ? true : prev.fitWithWhiteBg,
      }));
      setImageVersion((v) => v + 1);
    };
    img.onerror = () => {
      setUploadError('Could not read that image file. Please try a JPG, PNG, or WebP photo.');
    };
    img.src = src;
  }, [isPhoto, spec.width, spec.height]);

  const handleFile = useCallback(
    (file: File | null | undefined) => {
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        setUploadError('Please select a valid image file (JPG, PNG, or WebP).');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          loadImageFromSource(reader.result, file.name);
        }
      };
      reader.onerror = () => {
        setUploadError('Failed to read the selected file.');
      };
      reader.readAsDataURL(file);
    },
    [loadImageFromSource]
  );

  const handleLoadSample = () => {
    const sampleUrl = isPhoto ? generateSamplePhotoUrl() : generateSampleSignatureUrl();
    if (sampleUrl) {
      loadImageFromSource(sampleUrl, isPhoto ? 'sample-passport-photo.jpg' : 'sample-signature.jpg');
    }
  };

  // Draw crisp live WYSIWYG preview on the visible canvas immediately on every pan/zoom/DOP edit
  useEffect(() => {
    const img = loadedImageRef.current;
    const canvas = previewCanvasRef.current;
    if (!hasImage || !img || !canvas) return;

    const aspect = spec.width / spec.height;
    const previewScale = Math.max(1, Math.min(2.5, 420 / Math.max(spec.width, spec.height)));
    const previewW = Math.round(spec.width * previewScale);
    const previewH = Math.round(previewW / aspect);

    const rendered = renderResizedCanvas(
      img,
      { ...spec, width: previewW, height: previewH },
      transform,
      isPhoto ? dop : undefined
    );

    canvas.width = previewW;
    canvas.height = previewH;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, previewW, previewH);
      ctx.drawImage(rendered, 0, 0);
    }
  }, [hasImage, imageVersion, spec, transform, dop, isPhoto]);

  // Run debounced binary-search JPEG compression whenever inputs change
  useEffect(() => {
    const img = loadedImageRef.current;
    if (!hasImage || !img) {
      setResult(null);
      onStatusChange?.(false, null);
      return;
    }

    let cancelled = false;
    setIsProcessing(true);

    const timer = window.setTimeout(async () => {
      try {
        const compressed = await processAndCompressImage(
          img,
          spec,
          transform,
          isPhoto ? dop : undefined
        );
        if (cancelled) {
          URL.revokeObjectURL(compressed.dataUrl);
          return;
        }
        if (prevBlobUrlRef.current) {
          URL.revokeObjectURL(prevBlobUrlRef.current);
        }
        prevBlobUrlRef.current = compressed.dataUrl;
        setResult(compressed);
        onStatusChange?.(compressed.withinRange, compressed);
      } catch {
        if (!cancelled) {
          setUploadError('Unable to compress image with current settings.');
        }
      } finally {
        if (!cancelled) {
          setIsProcessing(false);
        }
      }
    }, 90);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [hasImage, imageVersion, spec.width, spec.height, spec.minKB, spec.maxKB, spec.dpi, transform, dop, isPhoto, onStatusChange]);

  // Pointer drag handlers for smooth pan
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!hasImage) return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originPanX: transform.panX,
      originPanY: transform.panY,
      boxWidth: rect.width || 240,
      boxHeight: rect.height || 240,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStateRef.current;
    if (!drag || !drag.active || drag.pointerId !== e.pointerId) return;
    const dx = (e.clientX - drag.startX) / drag.boxWidth;
    const dy = (e.clientY - drag.startY) / drag.boxHeight;
    setTransform((prev) => ({
      ...prev,
      panX: Math.max(-1.5, Math.min(1.5, drag.originPanX + dx)),
      panY: Math.max(-1.5, Math.min(1.5, drag.originPanY + dy)),
    }));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStateRef.current?.pointerId === e.pointerId) {
      dragStateRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const handleWheelZoom = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!hasImage) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    setTransform((prev) => ({
      ...prev,
      zoom: Number(Math.max(0.5, Math.min(3.5, prev.zoom + delta)).toFixed(2)),
    }));
  };

  const handleDownload = () => {
    if (!result) return;
    const cleanExam = examShortName.replace(/[^a-zA-Z0-9]+/g, '_');
    const assetType = isPhoto ? 'Photo' : 'Signature';
    const downloadName = `ExamPhotoKit_${cleanExam}_${assetType}_${result.width}x${result.height}.jpg`;
    const link = document.createElement('a');
    link.href = result.dataUrl;
    link.download = downloadName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Compute display frame size keeping aspect ratio natural and balanced
  const aspectRatio = spec.width / spec.height;
  const maxFrameWidth = isPhoto ? 248 : 340;
  const maxFrameHeight = isPhoto ? 280 : 185;
  let frameWidth = maxFrameWidth;
  let frameHeight = frameWidth / aspectRatio;
  if (frameHeight > maxFrameHeight) {
    frameHeight = maxFrameHeight;
    frameWidth = frameHeight * aspectRatio;
  }

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 flex flex-col justify-between h-full">
      <div>
        {/* Card Header: Clean title + unboxed tabular metadata */}
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              {isPhoto ? (
                <ImageIcon className="w-4 h-4 text-slate-700 shrink-0" aria-hidden="true" />
              ) : (
                <PenTool className="w-4 h-4 text-slate-700 shrink-0" aria-hidden="true" />
              )}
              <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
                {isPhoto ? 'Passport Photo' : 'Signature'}
              </h3>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-500 font-mono-tabular">
              <span className="font-semibold text-slate-700">
                {spec.width} × {spec.height} px
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {spec.minKB}–{spec.maxKB} KB
              </span>
              <span aria-hidden="true">·</span>
              <span>JPG</span>
              {spec.dpi && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{spec.dpi} DPI</span>
                </>
              )}
            </div>
          </div>

          {hasImage && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 min-h-[36px] text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Change</span>
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/*"
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
          className="hidden"
          aria-label={isPhoto ? 'Upload passport photo' : 'Upload signature'}
        />

        {uploadError && (
          <div
            role="alert"
            className="mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700 flex items-center gap-2"
          >
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{uploadError}</span>
          </div>
        )}

        {/* Upload Empty State OR Interactive Cropper */}
        {!hasImage ? (
          <div className="mt-4">
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingFile(true);
              }}
              onDragLeave={() => setIsDraggingFile(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingFile(false);
                handleFile(e.dataTransfer.files?.[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`min-h-[250px] rounded-xl border-2 border-dashed p-6 flex flex-col items-center justify-center text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                isDraggingFile
                  ? 'border-blue-600 bg-blue-50/60'
                  : 'border-slate-300 bg-slate-50/70 hover:border-slate-400 hover:bg-slate-50'
              }`}
            >
              <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center mb-3.5 shadow-2xs">
                <Upload className="w-5 h-5 text-slate-700" aria-hidden="true" />
              </div>
              <p className="font-display text-sm font-bold text-slate-900">
                {isPhoto ? 'Upload Passport Photo' : 'Upload Scanned Signature'}
              </p>
              <p className="text-xs text-slate-500 mt-1 max-w-[260px]">
                Drag &amp; drop JPG, PNG, or WebP here, or click to select from your device
              </p>
              <span className="mt-4 px-4 py-2.5 min-h-[44px] inline-flex items-center justify-center text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors">
                Choose {isPhoto ? 'Photo' : 'Signature'} File
              </span>
              <p className="mt-3 text-[11px] text-slate-400">
                Target: {physicalLabel} · Processed 100% locally
              </p>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-500">
              <span className="truncate">{specNote}</span>
              <button
                type="button"
                onClick={handleLoadSample}
                className="text-blue-700 hover:text-blue-800 font-semibold underline underline-offset-2 whitespace-nowrap shrink-0 cursor-pointer py-1"
              >
                Try Sample
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {/* Interactive Aspect-Locked Crop Stage */}
            <div className="rounded-xl bg-slate-100/90 border border-slate-200 p-4 flex flex-col items-center justify-center">
              <div className="w-full flex items-center justify-between text-[11px] text-slate-500 mb-2.5">
                <span className="flex items-center gap-1 font-medium">
                  <Move className="w-3.5 h-3.5" aria-hidden="true" />
                  Drag image to position
                </span>
                <button
                  type="button"
                  onClick={() => setShowGuide((g) => !g)}
                  className="font-medium text-slate-600 hover:text-slate-900 underline underline-offset-2 cursor-pointer"
                >
                  {showGuide ? 'Hide Guide' : 'Show Guide'}
                </button>
              </div>

              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onWheel={handleWheelZoom}
                style={{
                  width: `${Math.round(frameWidth)}px`,
                  height: `${Math.round(frameHeight)}px`,
                  touchAction: 'none',
                }}
                className="relative overflow-hidden rounded-lg border-2 border-slate-900 shadow-sm cursor-grab active:cursor-grabbing canvas-checkerboard select-none"
              >
                <canvas
                  ref={previewCanvasRef}
                  className="w-full h-full block pointer-events-none"
                />

                {/* Non-exported Alignment Guide Overlay */}
                {showGuide && (
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="absolute inset-0 w-full h-full pointer-events-none"
                    aria-hidden="true"
                  >
                    {isPhoto ? (
                      <>
                        {/* Subtle head & shoulders alignment oval */}
                        <ellipse
                          cx="50"
                          cy={dop.enabled ? '38' : '43'}
                          rx="27"
                          ry={dop.enabled ? '24' : '29'}
                          fill="none"
                          stroke="rgba(16, 185, 129, 0.7)"
                          strokeWidth="0.9"
                          strokeDasharray="3 2.5"
                        />
                        <line
                          x1="50"
                          y1="6"
                          x2="50"
                          y2={dop.enabled ? '76' : '94'}
                          stroke="rgba(15, 23, 42, 0.22)"
                          strokeWidth="0.6"
                          strokeDasharray="2 3"
                        />
                      </>
                    ) : (
                      <>
                        {/* Horizontal signature baseline & margins */}
                        <rect
                          x="6"
                          y="12"
                          width="88"
                          height="76"
                          fill="none"
                          stroke="rgba(16, 185, 129, 0.65)"
                          strokeWidth="0.9"
                          strokeDasharray="3 2.5"
                        />
                        <line
                          x1="8"
                          y1="68"
                          x2="92"
                          y2="68"
                          stroke="rgba(37, 99, 235, 0.35)"
                          strokeWidth="0.7"
                          strokeDasharray="2 2"
                        />
                      </>
                    )}
                  </svg>
                )}
              </div>

              <div className="mt-2 text-[11px] font-mono-tabular text-slate-500">
                Locked aspect ratio · {spec.width} × {spec.height} px · {fileName}
              </div>
            </div>

            {/* Zoom & Rotate Controls */}
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    setTransform((prev) => ({
                      ...prev,
                      zoom: Number(Math.max(0.5, prev.zoom - 0.1).toFixed(2)),
                    }))
                  }
                  aria-label="Zoom out"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>

                <div className="flex-1 flex flex-col">
                  <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 mb-1">
                    <span>Zoom</span>
                    <span className="font-mono-tabular text-slate-700">
                      {Math.round(transform.zoom * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={3.5}
                    step={0.02}
                    value={transform.zoom}
                    onChange={(e) =>
                      setTransform((prev) => ({
                        ...prev,
                        zoom: Number(e.target.value),
                      }))
                    }
                    aria-label="Zoom image"
                    className="w-full crop-slider"
                  />
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setTransform((prev) => ({
                      ...prev,
                      zoom: Number(Math.min(3.5, prev.zoom + 0.1).toFixed(2)),
                    }))
                  }
                  aria-label="Zoom in"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setTransform((prev) => ({
                      ...prev,
                      rotation: (prev.rotation + 90) % 360,
                    }))
                  }
                  aria-label="Rotate 90 degrees"
                  title="Rotate 90°"
                  className="min-h-[40px] px-3 flex items-center gap-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Rotate</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setTransform((prev) => ({
                      ...DEFAULT_TRANSFORM,
                      fitWithWhiteBg: prev.fitWithWhiteBg,
                      enhanceSignature: prev.enhanceSignature,
                    }))
                  }
                  aria-label="Reset crop position"
                  title="Reset Zoom & Pan"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Fit with White Background Toggle */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-slate-100">
                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none min-h-[40px]">
                  <input
                    type="checkbox"
                    checked={transform.fitWithWhiteBg}
                    onChange={(e) =>
                      setTransform((prev) => ({
                        ...prev,
                        fitWithWhiteBg: e.target.checked,
                        panX: 0,
                        panY: 0,
                        zoom: 1,
                      }))
                    }
                    className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600 accent-emerald-600 cursor-pointer"
                  />
                  <span className="text-xs sm:text-sm font-medium text-slate-800">
                    Fit with White Background
                  </span>
                </label>

                {!isPhoto && (
                  <label className="inline-flex items-center gap-2.5 cursor-pointer select-none min-h-[40px]">
                    <input
                      type="checkbox"
                      checked={transform.enhanceSignature}
                      onChange={(e) =>
                        setTransform((prev) => ({
                          ...prev,
                          enhanceSignature: e.target.checked,
                        }))
                      }
                      className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600 accent-blue-600 cursor-pointer"
                    />
                    <span className="text-xs sm:text-sm font-medium text-slate-800 inline-flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
                      Clean White Paper
                    </span>
                  </label>
                )}
              </div>

              {/* Optional Name & Date on Photo (DOP) Stamp */}
              {isPhoto && (
                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2.5 cursor-pointer select-none min-h-[40px]">
                      <input
                        type="checkbox"
                        checked={dop.enabled}
                        onChange={(e) =>
                          setDop((prev) => ({ ...prev, enabled: e.target.checked }))
                        }
                        className="w-4 h-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-600 accent-emerald-600 cursor-pointer"
                      />
                      <span className="text-xs sm:text-sm font-medium text-slate-800 inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                        Add Name &amp; Date on Photo (DOP)
                      </span>
                    </label>
                    {dopRecommended && !dop.enabled && (
                      <span className="text-[11px] font-medium text-amber-700">
                        Often required for {examShortName}
                      </span>
                    )}
                  </div>

                  {dop.enabled && (
                    <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200">
                      <label className="block">
                        <span className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Candidate Name
                        </span>
                        <input
                          type="text"
                          value={dop.name}
                          onChange={(e) =>
                            setDop((prev) => ({ ...prev, name: e.target.value }))
                          }
                          placeholder="e.g. RAHUL SHARMA"
                          maxLength={42}
                          className="w-full min-h-[40px] px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                        />
                      </label>
                      <label className="block">
                        <span className="block text-[11px] font-semibold text-slate-600 mb-1">
                          Date of Photo (DOP)
                        </span>
                        <input
                          type="date"
                          value={dop.date}
                          onChange={(e) =>
                            setDop((prev) => ({ ...prev, date: e.target.value }))
                          }
                          className="w-full min-h-[40px] px-3 py-1.5 text-sm font-mono-tabular bg-white border border-slate-200 rounded-lg text-slate-900 focus:border-blue-600 focus:outline-none"
                        />
                      </label>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Output Area: Live Verification Badge + 1-Click Download JPG */}
      {hasImage && (
        <div className="mt-5 pt-4 border-t border-slate-200 space-y-3">
          {/* Live Verification Badge */}
          {result && (
            <div
              role="status"
              aria-live="polite"
              className={`px-3.5 py-2.5 rounded-xl border flex items-center gap-2.5 text-xs sm:text-sm font-medium ${
                result.withinRange
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              {result.withinRange ? (
                <CheckCircle2
                  className="w-4 h-4 text-emerald-600 shrink-0"
                  aria-hidden="true"
                />
              ) : (
                <AlertTriangle
                  className="w-4 h-4 text-amber-600 shrink-0"
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0 flex-1">
                <span className="font-mono-tabular font-semibold">
                  {result.width}×{result.height} px
                </span>
                <span className="mx-1.5 text-slate-400" aria-hidden="true">
                  |
                </span>
                <span className="font-mono-tabular font-semibold">
                  {result.sizeKB.toFixed(1)} KB
                </span>
                <span className="mx-1.5" aria-hidden="true">
                  —
                </span>
                <span>
                  {result.withinRange
                    ? `Ready for ${portalName}`
                    : result.statusMessage}
                </span>
              </div>
            </div>
          )}

          {/* 1-Click Download JPG Button */}
          <button
            type="button"
            onClick={handleDownload}
            disabled={!result || isProcessing}
            className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-display font-bold text-sm flex items-center justify-center gap-2 shadow-xs active:scale-[0.99] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
          >
            <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {isProcessing
                ? 'Optimizing exact KB...'
                : `Download ${isPhoto ? 'Photo' : 'Signature'} JPG${
                    result ? ` (${result.sizeKB.toFixed(1)} KB)` : ''
                  }`}
            </span>
          </button>
        </div>
      )}
    </div>
  );
};
