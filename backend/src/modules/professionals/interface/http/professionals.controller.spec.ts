import { INestApplication } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import cookieParser from 'cookie-parser';
import sharp from 'sharp';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { FileStorage } from '../../../../shared/application/ports/file-storage.js';
import { PrismaService } from '../../../../shared/infrastructure/database/prisma/prisma.service.js';
import { UserRole } from '../../../auth/domain/user-role.js';
import { ProfessionalProfileRepository } from '../../application/ports/professional-profile.repository.js';
import { ProfessionalsModule } from '../../professionals.module.js';

const JWT_SECRET = 'test-secret-with-at-least-thirty-two-characters';
const PROFESSIONAL_ID = 'b6f9dd2e-c1a2-4b13-942f-e388a04735f7';

describe('ProfessionalsController', () => {
  const profiles = {
    zoneExists: vi.fn(),
    findMissingCategoryIds: vi.fn(),
    save: vi.fn(),
    findPublicById: vi.fn(),
    addPortfolioPhoto: vi.fn(),
  };
  const storage = { save: vi.fn(), delete: vi.fn() };
  const body = { zoneId: 2, categoryIds: [1], bio: 'Electrician', experienceRange: '4-7' };
  let app: INestApplication<App>;

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({
          isGlobal: true,
          ignoreEnvFile: true,
          load: [() => ({ JWT_SECRET })],
        }),
        ProfessionalsModule,
      ],
    })
      .overrideProvider(PrismaService)
      .useValue({})
      .overrideProvider(ProfessionalProfileRepository)
      .useValue(profiles)
      .overrideProvider(FileStorage)
      .useValue(storage)
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.use(cookieParser());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  async function signIn(role: UserRole) {
    const agent = request.agent(app.getHttpServer());
    const token = await new JwtService().signAsync(
      { user_id: PROFESSIONAL_ID, role },
      { secret: JWT_SECRET },
    );
    agent.jar.setCookie(`arreglao_access_token=${token}; Path=/api/v1`, '127.0.0.1', '/');
    const csrf = await agent.get('/api/v1/auth/csrf');
    return { agent, csrfToken: csrf.body.csrfToken as string };
  }

  it('saves the profile of the user in the session', async () => {
    profiles.zoneExists.mockResolvedValue(true);
    profiles.findMissingCategoryIds.mockResolvedValue([]);
    profiles.save.mockResolvedValue({ id: PROFESSIONAL_ID });
    const { agent, csrfToken } = await signIn(UserRole.PROFESSIONAL);

    await agent
      .put('/api/v1/professionals/me/profile')
      .set('X-CSRF-Token', csrfToken)
      .send(body)
      .expect(200, { id: PROFESSIONAL_ID });
    expect(profiles.save).toHaveBeenCalledWith(PROFESSIONAL_ID, body);
  });

  it('rejects changes without a session, with another role or without a CSRF token', async () => {
    const path = '/api/v1/professionals/me/profile';
    const client = await signIn(UserRole.CLIENT);
    const professional = await signIn(UserRole.PROFESSIONAL);

    await request(app.getHttpServer()).put(path).send(body).expect(401);
    await client.agent.put(path).set('X-CSRF-Token', client.csrfToken).send(body).expect(403);
    await professional.agent.put(path).send(body).expect(403);
    expect(profiles.save).not.toHaveBeenCalled();
  });

  it('receives a portfolio photo as multipart and stores it without metadata', async () => {
    const photo = await sharp({ create: { width: 4, height: 4, channels: 3, background: 'red' } })
      .withExif({ IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '10/1 59/1 0/1' } })
      .png()
      .toBuffer();
    expect((await sharp(photo).metadata()).exif).toBeDefined();
    storage.save.mockResolvedValue('http://files/photo.png');
    profiles.addPortfolioPhoto.mockResolvedValue({ status: 'ADDED', photo: { id: 'photo-id' } });
    const { agent, csrfToken } = await signIn(UserRole.PROFESSIONAL);

    await agent
      .post('/api/v1/professionals/me/portfolio-photos')
      .set('X-CSRF-Token', csrfToken)
      .field('caption', 'New panel')
      .attach('file', photo, '../../evil.html')
      .expect(201, { id: 'photo-id' });
    expect(storage.save.mock.calls[0]?.[0]).toMatch(
      new RegExp(`^professionals/${PROFESSIONAL_ID}/portfolio/[0-9a-f-]{36}\\.png$`),
    );
    const stored = await sharp(storage.save.mock.calls[0]?.[1]).metadata();
    expect(stored.format).toBe('png');
    expect(stored.exif).toBeUndefined();
    expect(profiles.addPortfolioPhoto).toHaveBeenCalledWith(
      PROFESSIONAL_ID,
      { imageUrl: 'http://files/photo.png', caption: 'New panel' },
      10,
    );
  });

  it('returns a public profile without a session', async () => {
    profiles.findPublicById.mockResolvedValue({ id: PROFESSIONAL_ID, fullName: 'Alex Morgan' });

    await request(app.getHttpServer())
      .get(`/api/v1/professionals/${PROFESSIONAL_ID}`)
      .expect(200, { id: PROFESSIONAL_ID, fullName: 'Alex Morgan' });
  });

  it('answers 404 when the profile is not visible and 400 for an invalid id', async () => {
    profiles.findPublicById.mockResolvedValue(null);

    await request(app.getHttpServer()).get(`/api/v1/professionals/${PROFESSIONAL_ID}`).expect(404);
    await request(app.getHttpServer()).get('/api/v1/professionals/1').expect(400);
  });
});
