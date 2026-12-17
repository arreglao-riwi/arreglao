export const REQUEST_PHOTO_STORAGE = Symbol('REQUEST_PHOTO_STORAGE');

/**
 * Infrastructure adapter pending PR #12 integration. It must sanitize the image,
 * write it under a server-generated request key and return its stable public URL.
 */
export interface RequestPhotoStorage {
  save(clientId: string, image: Buffer): Promise<string>;
  delete(url: string): Promise<void>;
}