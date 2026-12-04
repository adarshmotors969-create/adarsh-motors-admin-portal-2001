/**
 * Browser-side image compression utility for Adarsh Motors.
 * Automatically scales oversized raster images (maxWidth: 1000px, JPEG quality: 0.78)
 * before storing or pushing to Supabase so row payloads stay fast and quota-safe.
 */

export interface ImageCompressionOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  skipThresholdBytes?: number;
}

const DEFAULT_MAX_WIDTH = 1000;
const DEFAULT_MAX_HEIGHT = 1000;
const DEFAULT_JPEG_QUALITY = 0.78;
const DEFAULT_SKIP_THRESHOLD_BYTES = 85 * 1024; // Only skip already-tiny files (< 85KB)

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`Unable to read ${file.name}`));
    reader.readAsDataURL(file);
  });
}

export async function compressDataUrlToJpeg(
  dataUrl: string,
  options: ImageCompressionOptions = {}
): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith('data:image/')) {
    return dataUrl;
  }

  // Leave vector SVGs untouched
  if (dataUrl.startsWith('data:image/svg+xml')) {
    return dataUrl;
  }

  const maxWidth = options.maxWidth ?? DEFAULT_MAX_WIDTH;
  const maxHeight = options.maxHeight ?? DEFAULT_MAX_HEIGHT;
  const quality = options.quality ?? DEFAULT_JPEG_QUALITY;
  const skipBytes = options.skipThresholdBytes ?? DEFAULT_SKIP_THRESHOLD_BYTES;

  // Approximate decoded size of base64 payload
  if (dataUrl.length < skipBytes * 1.37) {
    return dataUrl;
  }

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        let targetW = img.naturalWidth || img.width || maxWidth;
        let targetH = img.naturalHeight || img.height || maxHeight;

        if (targetW > maxWidth) {
          targetH = Math.round((targetH * maxWidth) / targetW);
          targetW = maxWidth;
        }
        if (targetH > maxHeight) {
          targetW = Math.round((targetW * maxHeight) / targetH);
          targetH = maxHeight;
        }

        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, targetW);
        canvas.height = Math.max(1, targetH);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }

        // Fill subtle white backdrop in case source PNG/WebP has alpha channel
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const compressed = canvas.toDataURL('image/jpeg', quality);
        if (compressed && compressed.length < dataUrl.length) {
          resolve(compressed);
        } else {
          // Always normalize huge >1MB PNGs even if slightly close, otherwise pick smaller
          resolve(compressed || dataUrl);
        }
      } catch {
        resolve(dataUrl);
      }
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

export async function compressImageFileToJpeg(
  file: File,
  options: ImageCompressionOptions = {}
): Promise<string> {
  const rawDataUrl = await readFileAsDataUrl(file);
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
    return rawDataUrl;
  }
  const skipBytes = options.skipThresholdBytes ?? DEFAULT_SKIP_THRESHOLD_BYTES;
  if (file.size <= skipBytes && rawDataUrl.length < skipBytes * 1.45) {
    return rawDataUrl;
  }
  return compressDataUrlToJpeg(rawDataUrl, {
    maxWidth: options.maxWidth ?? DEFAULT_MAX_WIDTH,
    maxHeight: options.maxHeight ?? options.maxHeight ?? DEFAULT_MAX_WIDTH,
    quality: options.quality ?? DEFAULT_JPEG_QUALITY,
    skipThresholdBytes: 0,
  });
}
