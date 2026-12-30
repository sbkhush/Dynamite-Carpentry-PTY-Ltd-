export interface OptimizedImageResult {
  blob: Blob;
  contentType: 'image/webp' | 'image/jpeg';
  extension: 'webp' | 'jpg';
  width: number;
  height: number;
  originalSize: number;
  optimizedSize: number;
}

const ALLOWED_INPUT_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_INPUT_BYTES = 20 * 1024 * 1024; // 20 MB before client compression
const MAX_OUTPUT_BYTES = 10 * 1024 * 1024; // Matches storage.rules limit (10 MB)
const DEFAULT_MAX_DIMENSION = 1920;
const DEFAULT_QUALITY = 0.82;

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_INPUT_TYPES.includes(file.type)) {
    return `Unsupported file type (${file.type || 'unknown'}). Upload JPEG, PNG, or WebP images only.`;
  }
  if (file.size <= 0) {
    return 'Selected file is empty.';
  }
  if (file.size > MAX_INPUT_BYTES) {
    return 'Image exceeds the 20 MB pre-compression limit.';
  }
  return null;
}

export function sanitizeStorageFileStem(fileName: string): string {
  const withoutExt = fileName.replace(/\.[^/.]+$/, '');
  const clean = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return clean || 'photo';
}

function loadImageElement(file: File): Promise<{ img: HTMLImageElement; objectUrl: string }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => resolve({ img, objectUrl });
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode the selected image file.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, mimeType: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Resizes and compresses an image on the client via <canvas> before uploading to Firebase Storage.
 * Preserves aspect ratio, never upscales smaller photos, and outputs WebP with JPEG fallback.
 */
export async function optimizeImageForUpload(
  file: File,
  options: { maxDimension?: number; quality?: number } = {}
): Promise<OptimizedImageResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const maxDimension = options.maxDimension ?? DEFAULT_MAX_DIMENSION;
  const quality = options.quality ?? DEFAULT_QUALITY;

  const { img, objectUrl } = await loadImageElement(file);
  try {
    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) {
      throw new Error('Image dimensions could not be determined.');
    }

    const scale = Math.min(1, maxDimension / Math.max(srcW, srcH));
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Browser canvas context is unavailable for image optimization.');
    }

    ctx.drawImage(img, 0, 0, targetW, targetH);

    // Prefer WebP; fall back cleanly to JPEG if browser encodes PNG/null
    let blob = await canvasToBlob(canvas, 'image/webp', quality);
    let contentType: 'image/webp' | 'image/jpeg' = 'image/webp';
    let extension: 'webp' | 'jpg' = 'webp';

    if (!blob || blob.type !== 'image/webp') {
      blob = await canvasToBlob(canvas, 'image/jpeg', quality);
      contentType = 'image/jpeg';
      extension = 'jpg';
    }

    if (!blob) {
      throw new Error('Failed to compress image.');
    }

    if (blob.size > MAX_OUTPUT_BYTES) {
      blob = await canvasToBlob(canvas, 'image/jpeg', 0.68);
      contentType = 'image/jpeg';
      extension = 'jpg';
      if (!blob || blob.size > MAX_OUTPUT_BYTES) {
        throw new Error('Compressed image is still larger than the 10 MB upload limit.');
      }
    }

    return {
      blob,
      contentType,
      extension,
      width: targetW,
      height: targetH,
      originalSize: file.size,
      optimizedSize: blob.size,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
