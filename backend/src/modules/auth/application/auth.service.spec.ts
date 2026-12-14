import { BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma/prisma.service.js';

describe('AuthService', () => {
  const roleFindUnique = vi.fn();
  const userCreate = vi.fn();
  const userFindUnique = vi.fn();
  const signAsync = vi.fn();
  let authService: AuthService;

  beforeEach(() => {
    vi.clearAllMocks();
    const prisma = {
      role: { findUnique: roleFindUnique },
      user: { create: userCreate, findUnique: userFindUnique },
    } as unknown as PrismaService;
    const jwtService = { signAsync } as unknown as JwtService;
    const configService = { get: () => 'a'.repeat(32) };
    authService = new AuthService(prisma, jwtService, configService as never);
  });

  it('does not allow ADMIN or missing required contact fields during registration', async () => {
    await expect(
      authService.register({
        fullName: 'Ana Pérez',
        email: 'ana@example.com',
        password: 'secure-password',
        phone: '3001234567',
        city: 'Barranquilla',
        role: 'ADMIN',
      }),
    ).rejects.toMatchObject({
      response: {
        message: [{ field: 'role', message: 'Role must be either CLIENT or PROFESSIONAL.' }],
      },
    });

    await expect(
      authService.register({
        fullName: 'Ana Pérez',
        email: 'ana@example.com',
        password: 'secure-password',
        role: 'CLIENT',
      }),
    ).rejects.toBeInstanceOf(BadRequestException);

    expect(roleFindUnique).not.toHaveBeenCalled();
  });

  it('hashes the password before saving and returns a JWT session', async () => {
    roleFindUnique.mockResolvedValue({ id: 2, name: 'PROFESSIONAL' });
    userCreate.mockImplementation(async ({ data }) => ({
      id: 'b6f9dd2e-c1a2-4b13-942f-e388a04735f7',
      role: { name: 'PROFESSIONAL' },
      passwordHash: data.passwordHash,
    }));
    signAsync.mockResolvedValue('signed.jwt.token');

    await expect(
      authService.register({
        fullName: 'Ana Pérez',
        email: 'ANA@example.com',
        password: 'secure-password',
        phone: '3001234567',
        city: 'Barranquilla',
        address: 'Calle 10 #20-30',
        role: 'PROFESSIONAL',
      }),
    ).resolves.toEqual({ accessToken: 'signed.jwt.token', tokenType: 'Bearer' });

    const savedData = userCreate.mock.calls[0][0].data;
    expect(savedData.email).toBe('ana@example.com');
    expect(savedData.address).toBe('Calle 10 #20-30');
    expect(savedData.passwordHash).not.toBe('secure-password');
    await expect(compare('secure-password', savedData.passwordHash)).resolves.toBe(true);
    expect(signAsync).toHaveBeenCalledWith(
      { user_id: 'b6f9dd2e-c1a2-4b13-942f-e388a04735f7', role: 'PROFESSIONAL' },
      { secret: 'a'.repeat(32), expiresIn: '15m' },
    );
  });
});