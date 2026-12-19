export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export type ImageExtension = 'jpg' | 'png' | 'webp';

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPEG_SIGNATURE = Buffer.from([0xff, 0xd8, 0xff]);

/**
 * Detects the image type from its first bytes. The file name and the
 * Content-Type header are sent by the client, so they cannot be trusted.
 */
export function detectImageExtension(content: Buffer): ImageExtension | null {
  if (content.subarray(0, 3).equals(JPEG_SIGNATURE)) return 'jpg';
  if (content.subarray(0, 8).equals(PNG_SIGNATURE)) return 'png';
  if (
    content.toString('latin1', 0, 4) === 'RIFF' &&
    content.toString('latin1', 8, 12) === 'WEBP'
  ) {
    return 'webp';
  }
  return null;
}
