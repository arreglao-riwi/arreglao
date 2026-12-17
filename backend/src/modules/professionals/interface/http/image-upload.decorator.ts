import {
  applyDecorators,
  BadRequestException,
  Injectable,
  PipeTransform,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBadRequestResponse, ApiConsumes, ApiPayloadTooLargeResponse } from '@nestjs/swagger';
import { MAX_IMAGE_BYTES } from '../../domain/image-type.js';

/** Receives one image in the multipart field `file` and keeps it in memory until it is validated. */
export const ImageUpload = () =>
  applyDecorators(
    UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_IMAGE_BYTES, files: 1 } })),
    ApiConsumes('multipart/form-data'),
    ApiBadRequestResponse({
      description:
        'The file is missing, damaged, larger than 50 megapixels or not a JPG, PNG or WebP image.',
    }),
    ApiPayloadTooLargeResponse({ description: 'The image is larger than 5 MB.' }),
  );

/** Returns the content of the uploaded file and ignores the name and type sent by the client. */
@Injectable()
export class ImageContentPipe implements PipeTransform<{ buffer: Buffer } | undefined, Buffer> {
  transform(file: { buffer: Buffer } | undefined): Buffer {
    if (!file) {
      throw new BadRequestException([{ field: 'file', message: 'An image file is required.' }]);
    }
    return file.buffer;
  }
}
