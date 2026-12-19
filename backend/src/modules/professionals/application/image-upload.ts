import { randomUUID } from 'node:crypto';
import { BadRequestException } from '@nestjs/common';
import { ImageSanitizer } from '../../../shared/application/ports/image-sanitizer.js';
import { detectImageExtension } from '../domain/image-type.js';

/**
 * Validates an uploaded image and returns what can be stored: the content
 * without metadata and a generated key, so the client file name is never used.
 */
export async function prepareImage(
  sanitizer: ImageSanitizer,
  folder: string,
  image: Buffer,
): Promise<{ key: string; content: Buffer }> {
  const extension = detectImageExtension(image);
  if (!extension) throw invalidImage('The file must be a JPG, PNG or WebP image.');

  const content = await sanitizer.sanitize(image);
  if (!content) throw invalidImage('The image is damaged or has more than 50 megapixels.');

  return { key: `${folder}/${randomUUID()}.${extension}`, content };
}

function invalidImage(message: string): BadRequestException {
  return new BadRequestException([{ field: 'file', message }]);
}
