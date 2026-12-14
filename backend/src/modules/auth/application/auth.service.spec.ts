import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { AuthService } from './auth.service.js';
import { PrismaService } from '../../../shared/infrastructure/database/prisma/prisma.service.js';

describe('AuthService', () => {
  const roleFindUnique = vi.fn();
  const userCreate = vi.fn();
  const userFindUnique = vi.fn();
  const signAsync = vi.fn();
  let authService: AuthService;
  let jwtSecret: string | undefined;

  beforeEach(() => {
    vi.clearAllMocks();
    const prisma = {
      role: { findUnique: roleFindUnique },
      user: { create: userCreate, findUnique: userFindUnique },
    } as unknown as PrismaService;
    const jwtService = { signAsync } as unknown as JwtService;
    jwtSecret = 'a'.repeat(32);
    const configService = { get: () => jwtSecret };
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

  it('does not create an account when JWT_SECRET is missing', async () => {
    jwtSecret = undefined;

    await expect(
      authService.register({
        fullName: 'Ana Pérez',
        email: 'ana@example.com',
        password: 'secure-password',
        phone: '3001234567',
        city: 'Barranquilla',
        role: 'CLIENT',
      }),
    ).rejects.toThrow('JWT_SECRET must be at least 32 characters long');

    expect(roleFindUnique).not.toHaveBeenCalled();
    expect(userCreate).not.toHaveBeenCalled();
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
    ).resolves.toEqual({ accessToken: 'signed.jwt.token' });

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

  it('rejects an incorrect password', async () => {
    userFindUnique.mockResolvedValue({
      isActive: true,
      authProvider: 'LOCAL',
      passwordHash: await hash('CorrectPassword123!', 4),
      role: { name: 'CLIENT' },
    });

    await expect(
      authService.login({ email: 'ana@example.com', password: 'WrongPassword123!' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it.each([
    { isActive: false, authProvider: 'LOCAL', label: 'inactive account' },
    { isActive: true, authProvider: 'GOOGLE', label: 'non-local auth provider' },
  ])('rejects a $label', async ({ isActive, authProvider }) => {
    userFindUnique.mockResolvedValue({
      isActive,
      authProvider,
      passwordHash: 'unused-hash',
      role: { name: 'CLIENT' },
    });

    await expect(
      authService.login({ email: 'ana@example.com', password: 'CorrectPassword123!' }),
    ).rejects.toBeInstanceOf(UnauthorizedException);
  });
});