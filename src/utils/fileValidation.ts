import { APP_CONFIG } from '../config/constants';

export interface FileValidationResult {
  valid: boolean;
  error?: string;
}

const VALID_EXTENSION_RE = /\.(jpe?g|png|webp)$/i;

export function validateImageFile(file: File): FileValidationResult {
  const mimeOk = APP_CONFIG.acceptedImageTypes.includes(
    file.type as (typeof APP_CONFIG.acceptedImageTypes)[number]
  );
  const extFallbackOk = !file.type && VALID_EXTENSION_RE.test(file.name);

  if (!mimeOk && !extFallbackOk) {
    return {
      valid: false,
      error: `Unsupported format (${file.type || file.name || 'unknown'}). Please upload JPG, JPEG, PNG, or WEBP.`,
    };
  }

  if (file.size > APP_CONFIG.maxUploadSizeBytes) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return {
      valid: false,
      error: `File is too large (${mb} MB). Maximum allowed size is 15 MB.`,
    };
  }

  return { valid: true };
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Unable to read the selected file.'));
    reader.readAsDataURL(file);
  });
}
