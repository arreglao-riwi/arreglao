import { Logger } from '@nestjs/common';
import sharp from 'sharp';
import { SharpImageSanitizer } from './sharp-image-sanitizer.js';

const GPS = {
  GPSLatitudeRef: 'N',
  GPSLatitude: '10/1 59/1 0/1',
  GPSLongitudeRef: 'W',
  GPSLongitude: '74/1 48/1 0/1',
};

const createImage = (width = 40, height = 20) =>
  sharp({ create: { width, height, channels: 3, background: '#1e66f5' } });

describe('SharpImageSanitizer', () => {
  const sanitizer = new SharpImageSanitizer();

  beforeEach(() => {
    vi.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each(['jpeg', 'png', 'webp'] as const)(
    'removes the metadata of a %s image',
    async (format) => {
      const photo = await createImage()
        .withExif({ IFD0: { Make: 'PhoneBrand' }, IFD3: GPS })
        .withXmp('<x:xmpmeta xmlns:x="adobe:ns:meta/">home</x:xmpmeta>')
        .toFormat(format)
        .toBuffer();
      const before = await sharp(photo).metadata();
      expect(before.exif?.includes('PhoneBrand')).toBe(true);
      expect(before.xmp).toBeDefined();

      const clean = await sanitizer.sanitize(photo);

      const after = await sharp(clean!).metadata();
      expect(after).toMatchObject({ format, width: 40, height: 20 });
      expect(after.exif).toBeUndefined();
      expect(after.xmp).toBeUndefined();
    },
  );

  it('rotates the image before removing its orientation', async () => {
    const photo = await createImage(40, 20)
      .withMetadata({ orientation: 6 })
      .jpeg()
      .toBuffer();

    const clean = await sanitizer.sanitize(photo);

    const after = await sharp(clean!).metadata();
    expect(after).toMatchObject({ width: 20, height: 40 });
    expect(after.orientation).toBeUndefined();
  });

  it('removes data added after the image, such as the video of a motion photo', async () => {
    const photo = Buffer.concat([
      await createImage().jpeg().toBuffer(),
      Buffer.from('ftypmp42'),
    ]);

    const clean = await sanitizer.sanitize(photo);

    expect(clean?.includes('ftypmp42')).toBe(false);
  });

  it('rejects damaged images', async () => {
    const photo = await createImage(400, 400).jpeg().toBuffer();

    expect(
      await sanitizer.sanitize(photo.subarray(0, photo.length / 2)),
    ).toBeNull();
    expect(
      await sanitizer.sanitize(Buffer.from([0xff, 0xd8, 0xff, 0xe0])),
    ).toBeNull();
  });

  it('rejects images with more than 50 megapixels', async () => {
    const photo = await createImage(10_000, 5_001).png().toBuffer();

    expect(await sanitizer.sanitize(photo)).toBeNull();
  });
});
