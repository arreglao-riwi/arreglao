import { Module } from '@nestjs/common';
import { FileStorage } from '../../application/ports/file-storage.js';
import { LocalFileStorage } from './local-file-storage.js';

@Module({
  providers: [{ provide: FileStorage, useClass: LocalFileStorage }],
  exports: [FileStorage],
})
export class StorageModule {}
