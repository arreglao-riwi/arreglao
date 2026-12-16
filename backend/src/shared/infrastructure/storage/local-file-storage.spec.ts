import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LocalFileStorage } from './local-file-storage.js';

describe('LocalFileStorage', () => {
  let root: string;
  let uploads: string;
  let storage: LocalFileStorage;

  beforeEach(async () => {
    vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    root = await mkdtemp(join(tmpdir(), 'arreglao-storage-'));
    uploads = join(root, 'uploads');
    storage = new LocalFileStorage(
      new ConfigService({ UPLOADS_DIR: uploads, API_PUBLIC_URL: 'https://api.example.com/' }),
    );
  });

  afterEach(async () => {
    vi.restoreAllMocks();
    await rm(root, { recursive: true, force: true });
  });

  it('saves a file, returns its public URL and deletes it from that URL', async () => {
    const url = await storage.save('professionals/1/photo.jpg', Buffer.from('image'));

    expect(url).toBe('https://api.example.com/uploads/professionals/1/photo.jpg');
    const path = join(uploads, 'professionals/1/photo.jpg');
    expect(await readFile(path, 'utf8')).toBe('image');

    await storage.delete(url);
    expect(existsSync(path)).toBe(false);
  });

  it('uses localhost and the API port when there is no public URL', async () => {
    const local = new LocalFileStorage(new ConfigService({ UPLOADS_DIR: uploads, PORT: 3001 }));

    expect(await local.save('photo.jpg', Buffer.from('image'))).toBe(
      'http://localhost:3001/uploads/photo.jpg',
    );
  });

  it('never writes or deletes outside the uploads directory', async () => {
    const outside = join(root, 'secret.txt');
    await writeFile(outside, 'keep me');

    await expect(storage.save('../other.txt', Buffer.from('x'))).rejects.toThrow('outside');
    await storage.delete('https://api.example.com/uploads/../secret.txt');
    await storage.delete('https://other.example.com/uploads/photo.jpg');

    expect(existsSync(join(root, 'other.txt'))).toBe(false);
    expect(await readFile(outside, 'utf8')).toBe('keep me');
  });
});
