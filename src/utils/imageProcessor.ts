export interface DopSettings {
  enabled: boolean;
  name: string;
  date: string; // YYYY-MM-DD or DD-MM-YYYY
}

export interface CropTransform {
  zoom: number; // 1.0 to 3.5
  panX: number; // normalized offset in viewport units (-1..1 range roughly)
  panY: number;
  rotation: number; // 0, 90, 180, 270
  fitWithWhiteBg: boolean;
  enhanceSignature: boolean;
}

export interface TargetSpec {
  width: number;
  height: number;
  minKB: number;
  maxKB: number;
  dpi?: number;
}

export interface ProcessedResult {
  blob: Blob;
  dataUrl: string;
  sizeBytes: number;
  sizeKB: number;
  quality: number;
  width: number;
  height: number;
  withinRange: boolean;
  statusMessage: string;
  padded: boolean;
  dpi: number;
}

export const DEFAULT_TRANSFORM: CropTransform = {
  zoom: 1,
  panX: 0,
  panY: 0,
  rotation: 0,
  fitWithWhiteBg: false,
  enhanceSignature: false,
};

/**
 * Formats YYYY-MM-DD into DD-MM-YYYY for Indian exam DOP stamps.
 */
export function formatDopDate(rawDate: string): string {
  if (!rawDate) return '';
  const isoMatch = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    return `${isoMatch[3]}-${isoMatch[2]}-${isoMatch[1]}`;
  }
  return rawDate;
}

/**
 * Converts HTMLCanvasElement to JPEG Blob as a Promise.
 */
function canvasToJpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Failed to encode JPEG from canvas'));
        }
      },
      'image/jpeg',
      quality
    );
  });
}

/**
 * Patches JFIF APP0 header DPI bytes (if standard JFIF marker is present)
 * so portals like PAN NSDL (200 DPI) or UTI (300 DPI) read the requested DPI cleanly.
 */
function patchJpegDpiBytes(bytes: Uint8Array, dpi: number): Uint8Array {
  // Check SOI (FF D8) + APP0 (FF E0) + 'JFIF\0'
  if (
    bytes.length > 20 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff &&
    bytes[3] === 0xe0 &&
    bytes[6] === 0x4a && // J
    bytes[7] === 0x46 && // F
    bytes[8] === 0x49 && // I
    bytes[9] === 0x46 && // F
    bytes[10] === 0x00
  ) {
    const out = new Uint8Array(bytes);
    out[13] = 1; // units = dots per inch (1)
    out[14] = (dpi >> 8) & 0xff;
    out[15] = dpi & 0xff;
    out[16] = (dpi >> 8) & 0xff;
    out[17] = dpi & 0xff;
    return out;
  }
  return bytes;
}

/**
 * Safely pads a valid JPEG using standards-compliant JPEG COM (0xFF 0xFE) comment segments
 * when a small-dimension image (e.g., WBPSC 138x177 or IBPS 140x60) naturally encodes smaller
 * than the portal's mandatory minimum KB threshold.
 */
function padJpegToMinBytes(bytes: Uint8Array, targetBytes: number): Uint8Array {
  if (bytes.length >= targetBytes || bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return bytes;
  }

  // Insert right after APP0 if present, otherwise right after SOI (byte 2)
  let insertOffset = 2;
  if (bytes[2] === 0xff && bytes[3] === 0xe0 && bytes.length > 6) {
    const app0Len = (bytes[4] << 8) | bytes[5];
    if (2 + 2 + app0Len < bytes.length) {
      insertOffset = 4 + app0Len;
    }
  }

  let remaining = targetBytes - bytes.length;
  const segments: Uint8Array[] = [];
  let totalAdded = 0;

  while (remaining > 4) {
    // Each COM segment overhead is 4 bytes (FF FE + 2-byte length including those 2 length bytes)
    // Max payload per COM segment is 65533 bytes (segment total = 65535 + 2)
    const payloadLen = Math.min(remaining - 4, 60000);
    const segLenField = payloadLen + 2;
    const seg = new Uint8Array(4 + payloadLen);
    seg[0] = 0xff;
    seg[1] = 0xfe;
    seg[2] = (segLenField >> 8) & 0xff;
    seg[3] = segLenField & 0xff;
    // Fill payload with ASCII spaces (0x20)
    seg.fill(0x20, 4);
    segments.push(seg);
    totalAdded += seg.length;
    remaining -= seg.length;
  }

  if (totalAdded === 0) return bytes;

  const result = new Uint8Array(bytes.length + totalAdded);
  result.set(bytes.subarray(0, insertOffset), 0);
  let cursor = insertOffset;
  for (const seg of segments) {
    result.set(seg, cursor);
    cursor += seg.length;
  }
  result.set(bytes.subarray(insertOffset), cursor);
  return result;
}

/**
 * Computes geometry for rendering the source image into a target rectangle
 * with rotation, aspect-locked cover vs. contain (Fit with White Background), zoom, and pan.
 */
export function computeDrawGeometry(
  naturalWidth: number,
  naturalHeight: number,
  viewportWidth: number,
  viewportHeight: number,
  transform: CropTransform
) {
  const isRotated90 = transform.rotation % 180 !== 0;
  const effW = isRotated90 ? naturalHeight : naturalWidth;
  const effH = isRotated90 ? naturalWidth : naturalHeight;

  const coverScale = Math.max(viewportWidth / effW, viewportHeight / effH);
  const containScale = Math.min(viewportWidth / effW, viewportHeight / effH);
  const baseScale = transform.fitWithWhiteBg ? containScale : coverScale;

  const scale = baseScale * transform.zoom;
  const drawW = effW * scale;
  const drawH = effH * scale;

  // Pan is stored as fraction of viewport dimension so preview and export match identically
  const tx = transform.panX * viewportWidth;
  const ty = transform.panY * viewportHeight;

  return {
    effW,
    effH,
    scale,
    drawW,
    drawH,
    tx,
    ty,
  };
}

/**
 * Cleans dim greyish phone-camera paper backgrounds on signatures to pure crisp white
 * while darkening ink strokes.
 */
function applySignatureCleanup(ctx: CanvasRenderingContext2D, width: number, height: number) {
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // Estimate background brightness using 80th percentile sample
  let sumBright = 0;
  let brightCount = 0;
  for (let i = 0; i < data.length; i += 16) {
    const lum = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (lum > 110) {
      sumBright += lum;
      brightCount++;
    }
  }
  const avgPaper = brightCount > 0 ? sumBright / brightCount : 210;
  const whiteThreshold = Math.max(135, Math.min(220, avgPaper - 28));

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    if (lum >= whiteThreshold) {
      data[i] = 255;
      data[i + 1] = 255;
      data[i + 2] = 255;
    } else {
      // Gently deepen ink strokes while keeping anti-aliased edges smooth
      const factor = Math.max(0, lum / whiteThreshold);
      const curved = Math.pow(factor, 1.45);
      data[i] = Math.round(r * curved * 0.85);
      data[i + 1] = Math.round(g * curved * 0.85);
      data[i + 2] = Math.round(b * curved * 0.85);
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

/**
 * Renders the final resized canvas with exact dimensions, optional DOP stamp, and crisp resampling.
 */
export function renderResizedCanvas(
  img: HTMLImageElement,
  spec: TargetSpec,
  transform: CropTransform,
  dop?: DopSettings
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  const width = Math.max(20, Math.round(spec.width));
  const height = Math.max(20, Math.round(spec.height));
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  // Always fill pure white background first so transparent areas become crisp white in JPG
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  const hasDop = Boolean(dop?.enabled && (dop.name.trim() || dop.date.trim()));
  const stripHeight = hasDop ? Math.max(26, Math.min(Math.round(height * 0.19), 84)) : 0;
  const photoAreaHeight = height - stripHeight;

  const { scale, tx, ty } = computeDrawGeometry(
    img.naturalWidth,
    img.naturalHeight,
    width,
    photoAreaHeight,
    transform
  );

  // Clip strictly to the photo area above any DOP strip
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, width, photoAreaHeight);
  ctx.clip();

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  ctx.translate(width / 2 + tx, photoAreaHeight / 2 + ty);
  ctx.rotate((transform.rotation * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  ctx.restore();

  if (transform.enhanceSignature) {
    applySignatureCleanup(ctx, width, photoAreaHeight);
  }

  // Draw clean Name & Date of Photo (DOP) white strip at bottom
  if (hasDop && dop) {
    const stripY = photoAreaHeight;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, stripY, width, stripHeight);

    // Subtle hairline separator between photo and DOP strip
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(0, stripY, width, 1);

    const nameText = dop.name.trim().toUpperCase();
    const formattedDate = formatDopDate(dop.date.trim());
    const dateText = formattedDate ? `DOP: ${formattedDate}` : '';
    const lines = [nameText, dateText].filter(Boolean);

    ctx.fillStyle = '#0F172A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const horizontalPadding = Math.max(6, Math.round(width * 0.04));
    const maxTextWidth = width - horizontalPadding * 2;

    if (lines.length === 2) {
      let nameFontSize = Math.max(8, Math.floor(stripHeight * 0.36));
      ctx.font = `700 ${nameFontSize}px "Arial", "Helvetica", sans-serif`;
      while (ctx.measureText(lines[0]).width > maxTextWidth && nameFontSize > 7) {
        nameFontSize -= 0.5;
        ctx.font = `700 ${nameFontSize}px "Arial", "Helvetica", sans-serif`;
      }
      ctx.fillText(lines[0], width / 2, stripY + stripHeight * 0.33, maxTextWidth);

      let dateFontSize = Math.max(7.5, Math.floor(stripHeight * 0.31));
      ctx.font = `600 ${dateFontSize}px "Arial", "Helvetica", sans-serif`;
      while (ctx.measureText(lines[1]).width > maxTextWidth && dateFontSize > 6.5) {
        dateFontSize -= 0.5;
        ctx.font = `600 ${dateFontSize}px "Arial", "Helvetica", sans-serif`;
      }
      ctx.fillText(lines[1], width / 2, stripY + stripHeight * 0.72, maxTextWidth);
    } else if (lines.length === 1) {
      let fontSize = Math.max(9, Math.floor(stripHeight * 0.44));
      ctx.font = `700 ${fontSize}px "Arial", "Helvetica", sans-serif`;
      while (ctx.measureText(lines[0]).width > maxTextWidth && fontSize > 7) {
        fontSize -= 0.5;
        ctx.font = `700 ${fontSize}px "Arial", "Helvetica", sans-serif`;
      }
      ctx.fillText(lines[0], width / 2, stripY + stripHeight * 0.54, maxTextWidth);
    }
  }

  return canvas;
}

/**
 * Iterative Binary-Search JPEG Compression Engine.
 * Finds the highest-quality JPEG whose size lands strictly inside [minKB, maxKB].
 */
export async function processAndCompressImage(
  img: HTMLImageElement,
  spec: TargetSpec,
  transform: CropTransform,
  dop?: DopSettings
): Promise<ProcessedResult> {
  const canvas = renderResizedCanvas(img, spec, transform, dop);
  const dpi = spec.dpi || 200;
  const minBytes = Math.max(1, Math.round(spec.minKB * 1024));
  // Keep a small 256-byte safety buffer below maxKB so rounding never trips strict portal validators
  const maxBytes = Math.max(minBytes + 512, Math.round(spec.maxKB * 1024) - 256);
  const strictMaxBytes = Math.round(spec.maxKB * 1024);

  const encodeAtQuality = async (q: number): Promise<Uint8Array> => {
    const rawBlob = await canvasToJpegBlob(canvas, q);
    const rawBuf = new Uint8Array(await rawBlob.arrayBuffer());
    return patchJpegDpiBytes(rawBuf, dpi);
  };

  // Start by checking high quality (0.94)
  let bestBytes = await encodeAtQuality(0.94);
  let bestQuality = 0.94;
  let padded = false;

  if (bestBytes.length > maxBytes) {
    // Binary search for the highest quality that stays <= maxBytes
    let low = 0.05;
    let high = 0.94;
    let foundCandidate: Uint8Array | null = null;
    let foundQuality = low;

    for (let iter = 0; iter < 12; iter++) {
      const mid = (low + high) / 2;
      const candidate = await encodeAtQuality(mid);
      if (candidate.length <= maxBytes) {
        foundCandidate = candidate;
        foundQuality = mid;
        low = mid;
      } else {
        high = mid;
      }
    }

    if (foundCandidate) {
      bestBytes = foundCandidate;
      bestQuality = foundQuality;
    } else {
      // Even at 0.05 it exceeded maxBytes — take lowest achievable
      bestBytes = await encodeAtQuality(0.05);
      bestQuality = 0.05;
    }
  } else if (bestBytes.length < minBytes) {
    // Try max JPEG quality (0.99) first to naturally add detail/size before padding
    const maxQBytes = await encodeAtQuality(0.99);
    if (maxQBytes.length <= maxBytes) {
      bestBytes = maxQBytes;
      bestQuality = 0.99;
    }
  }

  // If still smaller than portal's mandatory minKB (e.g. WBPSC 138x177 or IBPS 140x60),
  // cleanly pad with standards-compliant JPEG COM segment to land inside [minKB, maxKB]
  if (bestBytes.length < minBytes && minBytes < strictMaxBytes) {
    const headroom = Math.max(0, maxBytes - minBytes);
    const idealTarget = minBytes + Math.min(Math.round(headroom * 0.25), 2560);
    const paddedBytes = padJpegToMinBytes(bestBytes, Math.min(idealTarget, maxBytes));
    if (paddedBytes.length >= minBytes && paddedBytes.length <= strictMaxBytes) {
      bestBytes = paddedBytes;
      padded = true;
    }
  }

  const finalBlob = new Blob([bestBytes.buffer as ArrayBuffer], { type: 'image/jpeg' });
  const dataUrl = URL.createObjectURL(finalBlob);
  const sizeBytes = finalBlob.size;
  const sizeKB = Number((sizeBytes / 1024).toFixed(1));
  const withinRange = sizeBytes >= minBytes && sizeBytes <= strictMaxBytes;

  let statusMessage = 'Within target size range';
  if (sizeBytes > strictMaxBytes) {
    statusMessage = `Minimum achievable JPEG (${sizeKB} KB) exceeds ${spec.maxKB} KB limit — try smaller dimensions or higher max KB.`;
  } else if (sizeBytes < minBytes) {
    statusMessage = `File size (${sizeKB} KB) is below ${spec.minKB} KB minimum.`;
  }

  return {
    blob: finalBlob,
    dataUrl,
    sizeBytes,
    sizeKB,
    quality: Math.round(bestQuality * 100),
    width: canvas.width,
    height: canvas.height,
    withinRange,
    statusMessage,
    padded,
    dpi,
  };
}

/**
 * Generates a realistic local sample passport portrait on an HTML5 canvas (zero network calls)
 * so users can test crop, zoom, DOP stamp, and KB compression immediately.
 */
export function generateSamplePhotoUrl(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Clean light studio backdrop with subtle vignette
  const bg = ctx.createRadialGradient(360, 340, 80, 360, 450, 620);
  bg.addColorStop(0, '#F8FAFC');
  bg.addColorStop(1, '#E2E8F0');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 720, 900);

  // Subtle fabric texture noise so JPEG compression behaves like a real studio portrait
  const imgData = ctx.getImageData(0, 0, 720, 900);
  const d = imgData.data;
  for (let i = 0; i < d.length; i += 4) {
    const jitter = ((Math.sin(i * 12.9898) * 43758.5453) % 1) * 5;
    d[i] = Math.min(255, Math.max(0, d[i] + jitter));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + jitter));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + jitter));
  }
  ctx.putImageData(imgData, 0, 0);

  // Shoulders & formal blazer
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.moveTo(95, 900);
  ctx.quadraticCurveTo(115, 650, 265, 605);
  ctx.lineTo(455, 605);
  ctx.quadraticCurveTo(605, 650, 625, 900);
  ctx.closePath();
  ctx.fill();

  // Crisp white collar shirt V
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(290, 600);
  ctx.lineTo(360, 760);
  ctx.lineTo(430, 600);
  ctx.closePath();
  ctx.fill();

  // Formal tie
  ctx.fillStyle = '#0F766E';
  ctx.beginPath();
  ctx.moveTo(346, 625);
  ctx.lineTo(374, 625);
  ctx.lineTo(382, 745);
  ctx.lineTo(360, 775);
  ctx.lineTo(338, 745);
  ctx.closePath();
  ctx.fill();

  // Neck
  ctx.fillStyle = '#D6A47E';
  ctx.beginPath();
  ctx.roundRect(314, 520, 92, 110, 24);
  ctx.fill();

  // Subtle neck shadow
  ctx.fillStyle = 'rgba(120, 65, 35, 0.18)';
  ctx.beginPath();
  ctx.ellipse(360, 558, 46, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ears
  ctx.fillStyle = '#D9A782';
  ctx.beginPath();
  ctx.ellipse(226, 390, 22, 42, -0.08, 0, Math.PI * 2);
  ctx.ellipse(494, 390, 22, 42, 0.08, 0, Math.PI * 2);
  ctx.fill();

  // Head / face
  const skinGrad = ctx.createRadialGradient(345, 350, 30, 360, 385, 180);
  skinGrad.addColorStop(0, '#E8BE9E');
  skinGrad.addColorStop(1, '#CE9872');
  ctx.fillStyle = skinGrad;
  ctx.beginPath();
  ctx.ellipse(360, 378, 134, 174, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hair
  ctx.fillStyle = '#1E1B18';
  ctx.beginPath();
  ctx.moveTo(226, 355);
  ctx.quadraticCurveTo(212, 220, 310, 188);
  ctx.quadraticCurveTo(390, 172, 456, 212);
  ctx.quadraticCurveTo(506, 252, 494, 355);
  ctx.quadraticCurveTo(474, 285, 438, 268);
  ctx.quadraticCurveTo(360, 248, 282, 272);
  ctx.quadraticCurveTo(244, 290, 226, 355);
  ctx.closePath();
  ctx.fill();

  // Eyebrows
  ctx.strokeStyle = '#29211D';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(276, 344);
  ctx.quadraticCurveTo(306, 332, 334, 344);
  ctx.moveTo(386, 344);
  ctx.quadraticCurveTo(414, 332, 444, 344);
  ctx.stroke();

  // Eyes
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(305, 376, 21, 11, 0, 0, Math.PI * 2);
  ctx.ellipse(415, 376, 21, 11, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1F1A17';
  ctx.beginPath();
  ctx.arc(305, 376, 9, 0, Math.PI * 2);
  ctx.arc(415, 376, 9, 0, Math.PI * 2);
  ctx.fill();

  // Eye catchlights
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(308, 373, 2.5, 0, Math.PI * 2);
  ctx.arc(418, 373, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Nose
  ctx.strokeStyle = '#B47D59';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(360, 372);
  ctx.lineTo(354, 432);
  ctx.quadraticCurveTo(360, 442, 372, 434);
  ctx.stroke();

  // Natural neutral expression mouth
  ctx.strokeStyle = '#9D5D48';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(324, 476);
  ctx.quadraticCurveTo(360, 490, 396, 476);
  ctx.stroke();

  return canvas.toDataURL('image/jpeg', 0.92);
}

/**
 * Generates a realistic local sample white-paper signature on an HTML5 canvas (zero network calls).
 */
export function generateSampleSignatureUrl(): string {
  const canvas = document.createElement('canvas');
  canvas.width = 760;
  canvas.height = 300;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Slightly off-white realistic scanned paper tone so "Clean White Paper" toggle shows an audible visual improvement
  ctx.fillStyle = '#F3F4F6';
  ctx.fillRect(0, 0, 760, 300);

  ctx.strokeStyle = '#111827';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Stylized realistic running-hand signature ("R. Sharma")
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(118, 196);
  ctx.bezierCurveTo(130, 128, 146, 86, 162, 78);
  ctx.bezierCurveTo(186, 68, 206, 98, 174, 126);
  ctx.bezierCurveTo(156, 142, 140, 142, 168, 166);
  ctx.bezierCurveTo(188, 184, 208, 198, 224, 184);
  ctx.bezierCurveTo(240, 170, 248, 138, 266, 144);
  ctx.bezierCurveTo(282, 150, 272, 186, 294, 182);
  ctx.bezierCurveTo(318, 178, 336, 120, 356, 114);
  ctx.bezierCurveTo(372, 108, 352, 182, 374, 182);
  ctx.bezierCurveTo(396, 182, 412, 144, 430, 150);
  ctx.bezierCurveTo(446, 156, 444, 184, 464, 180);
  ctx.bezierCurveTo(484, 176, 502, 142, 524, 146);
  ctx.bezierCurveTo(542, 150, 542, 182, 566, 176);
  ctx.bezierCurveTo(590, 170, 616, 150, 646, 154);
  ctx.stroke();

  // Signature flourish underline
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(156, 224);
  ctx.quadraticCurveTo(370, 202, 612, 214);
  ctx.stroke();

  return canvas.toDataURL('image/jpeg', 0.92);
}
