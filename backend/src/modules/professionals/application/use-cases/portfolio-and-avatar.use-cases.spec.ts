import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { FileStorage } from '../../../../shared/application/ports/file-storage.js';
import { ProfessionalProfileRepository } from '../ports/professional-profile.repository.js';
import { AddPortfolioPhotoUseCase } from './add-portfolio-photo.use-case.js';
import { DeletePortfolioPhotoUseCase } from './delete-portfolio-photo.use-case.js';
import { UpdateAvatarUseCase } from './update-avatar.use-case.js';

const JPG = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);
const CLEAN_JPG = Buffer.from('image without metadata');
const HTML = Buffer.from('<script>alert(1)</script>');

const profiles = {
  replaceAvatar: vi.fn(),
  addPortfolioPhoto: vi.fn(),
  deletePortfolioPhoto: vi.fn(),
};
const storage = { save: vi.fn(), delete: vi.fn() };
const sanitizer = { sanitize: vi.fn() };
const dependencies = [
  profiles as unknown as ProfessionalProfileRepository,
  storage as unknown as FileStorage,
] as const;

beforeEach(() => {
  vi.resetAllMocks();
  storage.save.mockImplementation(async (key: string) => `http://files/${key}`);
  sanitizer.sanitize.mockResolvedValue(CLEAN_JPG);
});

describe('UpdateAvatarUseCase', () => {
  const useCase = new UpdateAvatarUseCase(...dependencies, sanitizer);

  it('saves the new avatar and deletes the previous file', async () => {
    profiles.replaceAvatar.mockResolvedValue({ previousUrl: 'http://files/old.jpg' });

    const { avatarUrl } = await useCase.execute('user-id', JPG);

    expect(avatarUrl).toMatch(/^http:\/\/files\/professionals\/user-id\/avatar\/[0-9a-f-]{36}\.jpg$/);
    expect(profiles.replaceAvatar).toHaveBeenCalledWith('user-id', avatarUrl);
    expect(storage.delete.mock.calls).toEqual([['http://files/old.jpg']]);
  });

  it('stores the image without metadata, never the original', async () => {
    profiles.replaceAvatar.mockResolvedValue({ previousUrl: null });

    await useCase.execute('user-id', JPG);

    expect(sanitizer.sanitize).toHaveBeenCalledWith(JPG);
    expect(storage.save).toHaveBeenCalledExactlyOnceWith(expect.any(String), CLEAN_JPG);
  });

  it('removes the new file when there is no profile', async () => {
    profiles.replaceAvatar.mockResolvedValue(null);

    await expect(useCase.execute('user-id', JPG)).rejects.toBeInstanceOf(ConflictException);
    expect(storage.delete).toHaveBeenCalledTimes(1);
  });

  it('removes the new file and keeps the error when the database fails', async () => {
    profiles.replaceAvatar.mockRejectedValue(new Error('database down'));

    await expect(useCase.execute('user-id', JPG)).rejects.toThrow('database down');
    expect(storage.delete).toHaveBeenCalledTimes(1);
  });
});

describe('AddPortfolioPhotoUseCase', () => {
  const useCase = new AddPortfolioPhotoUseCase(...dependencies, sanitizer);

  it('returns the added photo', async () => {
    const photo = { id: 'photo-id' };
    profiles.addPortfolioPhoto.mockResolvedValue({ status: 'ADDED', photo });

    await expect(useCase.execute('user-id', JPG, 'My work')).resolves.toBe(photo);
    expect(profiles.addPortfolioPhoto).toHaveBeenCalledWith(
      'user-id',
      { imageUrl: expect.stringContaining('/user-id/portfolio/'), caption: 'My work' },
      10,
    );
    expect(storage.save).toHaveBeenCalledExactlyOnceWith(expect.any(String), CLEAN_JPG);
    expect(storage.delete).not.toHaveBeenCalled();
  });

  it.each([
    ['LIMIT_REACHED', 'at most 10 photos'],
    ['PROFILE_NOT_FOUND', 'Create your professional profile'],
  ])('removes the file when the result is %s', async (status, message) => {
    profiles.addPortfolioPhoto.mockResolvedValue({ status });

    await expect(useCase.execute('user-id', JPG, null)).rejects.toThrow(message);
    expect(storage.delete).toHaveBeenCalledTimes(1);
  });

  it('does not store a file that is not an image', async () => {
    await expect(useCase.execute('user-id', HTML, null)).rejects.toBeInstanceOf(BadRequestException);
    expect(storage.save).not.toHaveBeenCalled();
  });

  it('does not store an image that cannot be cleaned', async () => {
    sanitizer.sanitize.mockResolvedValue(null);

    await expect(useCase.execute('user-id', JPG, null)).rejects.toBeInstanceOf(BadRequestException);
    expect(storage.save).not.toHaveBeenCalled();
  });
});

describe('DeletePortfolioPhotoUseCase', () => {
  const useCase = new DeletePortfolioPhotoUseCase(...dependencies);

  it('deletes the file after deleting the photo', async () => {
    profiles.deletePortfolioPhoto.mockResolvedValue('http://files/photo.jpg');

    await useCase.execute('user-id', 'photo-id');
    expect(storage.delete).toHaveBeenCalledWith('http://files/photo.jpg');
  });

  it('answers 404 when the professional does not own the photo', async () => {
    profiles.deletePortfolioPhoto.mockResolvedValue(null);

    await expect(useCase.execute('user-id', 'photo-id')).rejects.toBeInstanceOf(NotFoundException);
    expect(storage.delete).not.toHaveBeenCalled();
  });
});
