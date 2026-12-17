import { Module } from '@nestjs/common';
import { FileStorage } from '../../application/ports/file-storage.js';
import { ImageSanitizer } from '../../application/ports/image-sanitizer.js';
import { LocalFileStorage } from './local-file-storage.js';
import { SharpImageSanitizer } from './sharp-image-sanitizer.js';

@Module({
  providers: [
    { provide: FileStorage, useClass: LocalFileStorage },
    { provide: ImageSanitizer, useClass: SharpImageSanitizer },
  ],
  exports: [FileStorage, ImageSanitizer],
})
export class StorageModule {}
