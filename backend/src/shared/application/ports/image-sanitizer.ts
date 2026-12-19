/** Abstract class instead of interface so Nest can use it as an injection token. */
export abstract class ImageSanitizer {
  /**
   * Rebuilds a JPG, PNG or WebP image from its pixels, so metadata such as the
   * GPS location is not kept. Returns null when the image is damaged or too large.
   */
  abstract sanitize(image: Buffer): Promise<Buffer | null>;
}
