import { Injectable, Logger } from '@nestjs/common';
import sharp from 'sharp';
import { ImageSanitizer } from '../../application/ports/image-sanitizer.js';

/** A small file can need a lot of memory once it is decoded, so the pixels are limited too. */
const MAX_PIXELS = 50_000_000;

/** sharp keeps the input format and drops all metadata unless it is told to keep it. */
@Injectable()
export class SharpImageSanitizer implements ImageSanitizer {
  private readonly logger = new Logger(SharpImageSanitizer.name);

  async sanitize(image: Buffer): Promise<Buffer | null> {
    try {
      // failOn 'error' rejects damaged images but accepts the harmless warnings of some phone photos.
      return await sharp(image, {
        failOn: 'error',
        limitInputPixels: MAX_PIXELS,
      })
        .autoOrient() // The rotation is stored in the metadata, so it is applied before losing it.
        .toBuffer();
    } catch (error) {
      this.logger.warn(
        `Image rejected: ${error instanceof Error ? error.message : String(error)}`,
      );
      return null;
    }
  }
}
