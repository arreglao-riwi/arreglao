import { mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve, sep } from 'node:path';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { FileStorage } from '../../application/ports/file-storage.js';

export const UPLOADS_ROUTE = '/uploads/';

/** Development storage: keeps the files on disk. main.ts serves them under /uploads/. */
@Injectable()
export class LocalFileStorage implements FileStorage {
  private readonly logger = new Logger(LocalFileStorage.name);
  private readonly directory: string;
  private readonly baseUrl: string;

  constructor(configService: ConfigService) {
    const apiUrl =
      configService.get<string>('API_PUBLIC_URL') ??
      `http://localhost:${configService.get<number>('PORT', 3000)}`;
    this.directory = resolve(configService.get<string>('UPLOADS_DIR', 'uploads'));
    this.baseUrl = `${apiUrl.replace(/\/+$/, '')}${UPLOADS_ROUTE}`;
  }

  async save(key: string, content: Buffer): Promise<string> {
    const path = this.resolvePath(key);
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, content, { flag: 'wx' });
    return `${this.baseUrl}${key}`;
  }

  async delete(url: string): Promise<void> {
    try {
      if (!url.startsWith(this.baseUrl)) {
        throw new Error('The URL does not belong to this storage');
      }
      await rm(this.resolvePath(url.slice(this.baseUrl.length)), { force: true });
    } catch (error) {
      this.logger.warn(`Could not delete ${url}: ${String(error)}`);
    }
  }

  private resolvePath(key: string): string {
    const path = resolve(this.directory, key);
    if (!path.startsWith(`${this.directory}${sep}`)) {
      throw new Error('The file key points outside the uploads directory');
    }
    return path;
  }
}
