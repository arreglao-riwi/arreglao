import { randomUUID } from 'node:crypto';
import { BadRequestException } from '@nestjs/common';
import { detectImageExtension } from '../domain/image-type.js';

/** Builds a storage key with a generated name: the client file name is never used. */
export function createImageKey(folder: string, image: Buffer): string {
  const extension = detectImageExtension(image);
  if (!extension) {
    throw new BadRequestException([
      { field: 'file', message: 'The file must be a JPG, PNG or WebP image.' },
    ]);
  }
  return `${folder}/${randomUUID()}.${extension}`;
}
