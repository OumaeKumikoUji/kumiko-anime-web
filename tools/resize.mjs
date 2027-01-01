// Browser only. Input is a local File or Blob. No uploads.
const ALLOWED_TYPES = new Set(['image/webp', 'image/jpeg', 'image/png']);

export async function thumbnail(file, width = 320, quality = 0.82, type = 'image/webp') {
  if (!Number.isSafeInteger(width) || width < 1 || width > 4096 ||
      !Number.isFinite(quality) || quality < 0 || quality > 1) {
    throw new RangeError('Invalid width or quality');
  }
  if (!ALLOWED_TYPES.has(type)) {
    throw new RangeError('Unsupported output MIME type');
  }
  if (typeof Blob !== 'undefined' && !(file instanceof Blob)) {
    throw new TypeError('Expected a File or Blob');
  }
  if (typeof createImageBitmap !== 'function' || typeof document === 'undefined') {
    throw new Error('thumbnail() requires a browser environment');
  }
  const image = await createImageBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(width, image.width);
    canvas.height = Math.max(1, Math.round(image.height * canvas.width / image.width));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) => canvas.toBlob(
      blob => blob ? resolve(blob) : reject(new Error('Encoding failed')),
      type,
      quality,
    ));
  } finally {
    image.close();
  }
}
