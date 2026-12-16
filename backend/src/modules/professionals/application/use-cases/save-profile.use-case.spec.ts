import { ProfessionalProfileRepository } from '../ports/professional-profile.repository.js';
import { SaveProfileUseCase } from './save-profile.use-case.js';

describe('SaveProfileUseCase', () => {
  const data = { zoneId: 2, categoryIds: [1, 3], bio: 'Electrician', experienceRange: '4-7' as const };
  const profiles = { zoneExists: vi.fn(), findMissingCategoryIds: vi.fn(), save: vi.fn() };
  const useCase = new SaveProfileUseCase(profiles as unknown as ProfessionalProfileRepository);

  beforeEach(() => {
    vi.resetAllMocks();
    profiles.zoneExists.mockResolvedValue(true);
    profiles.findMissingCategoryIds.mockResolvedValue([]);
  });

  it('saves the profile of the given user', async () => {
    profiles.save.mockResolvedValue({ id: 'user-id' });

    await expect(useCase.execute('user-id', data)).resolves.toEqual({ id: 'user-id' });
    expect(profiles.save).toHaveBeenCalledWith('user-id', data);
  });

  it('reports every unknown zone and category without saving', async () => {
    profiles.zoneExists.mockResolvedValue(false);
    profiles.findMissingCategoryIds.mockResolvedValue([3]);

    await expect(useCase.execute('user-id', data)).rejects.toMatchObject({
      response: {
        message: [
          { field: 'zoneId', message: 'Zone 2 does not exist.' },
          { field: 'categoryIds', message: 'These categories do not exist: 3.' },
        ],
      },
    });
    expect(profiles.save).not.toHaveBeenCalled();
  });
});
