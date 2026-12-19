/** Abstract class instead of interface so Nest can use it as an injection token. */
export abstract class FileStorage {
  /** Stores the file under `key` (for example `professionals/<id>/photo.jpg`) and returns its public URL. */
  abstract save(key: string, content: Buffer): Promise<string>;

  /**
   * Deletes a file from the URL returned by `save`. Best effort: failures are
   * logged and never thrown, so a leftover file cannot break a finished request.
   */
  abstract delete(url: string): Promise<void>;
}
