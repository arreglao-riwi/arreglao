import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { z } from 'zod';
import { PrismaService } from '../../../shared/infrastructure/database/prisma/prisma.service.js';
import { isUserRole, UserRole } from '../domain/user-role.js';

const passwordSchema = z
  .string()
  .min(8)
  .refine((password) => Buffer.byteLength(password, 'utf8') <= 72, {
    message: 'Password cannot exceed 72 bytes',
  });

const loginPasswordSchema = z
  .string()
  .min(1)
  .refine((password) => Buffer.byteLength(password, 'utf8') <= 72);

const registerSchema = z
  .object({
    fullName: z.string().trim().min(1).max(100),
    email: z.string().trim().email().max(120).transform((email) => email.toLowerCase()),
    password: passwordSchema,
    phone: z.string().trim().min(1).max(20),
    city: z.string().trim().min(1).max(50),
    address: z.string().trim().min(1).max(200).optional(),
    role: z.enum([UserRole.CLIENT, UserRole.PROFESSIONAL], {
      error: 'Role must be either CLIENT or PROFESSIONAL.',
    }),
  })
  .strict();

const loginSchema = z
  .object({
    email: z.string().trim().email().max(120).transform((email) => email.toLowerCase()),
    password: loginPasswordSchema,
  })
  .strict();

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(input: unknown) {
    const data = this.parse(registerSchema, input);
    const secret = this.getJwtSecret();
    const role = await this.prisma.role.findUnique({ where: { name: data.role } });
    if (!role) {
      throw new InternalServerErrorException('The requested role is not configured');
    }

    const passwordHash = await hash(data.password, 12);
    let user;
    try {
      user = await this.prisma.user.create({
        data: {
          roleId: role.id,
          fullName: data.fullName,
          email: data.email,
          phone: data.phone,
          city: data.city,
          address: data.address,
          passwordHash,
        },
        select: { id: true, role: { select: { name: true } } },
      });
    } catch (error) {
      if (this.getPrismaErrorCode(error) === 'P2002') {
        throw new ConflictException('An account with this email already exists');
      }
      throw error;
    }

    return this.createSession(user.id, user.role.name, secret);
  }

  async login(input: unknown) {
    const data = this.parse(loginSchema, input);
    const user = await this.prisma.user.findUnique({
      where: { email: data.email },
      include: { role: true },
    });

    if (
      !user ||
      !user.isActive ||
      user.authProvider !== 'LOCAL' ||
      !user.passwordHash ||
      !isUserRole(user.role.name) ||
      !(await compare(data.password, user.passwordHash))
    ) {
      throw new UnauthorizedException('Email or password is incorrect');
    }

    return this.createSession(user.id, user.role.name);
  }

  private async createSession(userId: string, role: string, secret = this.getJwtSecret()) {
    if (!isUserRole(role)) {
      throw new UnauthorizedException('The account does not have a valid role');
    }

    const accessToken = await this.jwtService.signAsync(
      { user_id: userId, role },
      { secret, expiresIn: '15m' },
    );

    return { accessToken };
  }

  private getJwtSecret(): string {
    const secret = this.configService.get<string>('JWT_SECRET');
    if (!secret || secret.length < 32) {
      throw new InternalServerErrorException('JWT_SECRET must be at least 32 characters long');
    }
    return secret;
  }

  private parse<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
    const result = schema.safeParse(input);
    if (!result.success) {
      throw new BadRequestException(
        result.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      );
    }
    return result.data;
  }

  private getPrismaErrorCode(error: unknown): string | undefined {
    if (typeof error !== 'object' || error === null || !('code' in error)) return undefined;
    return typeof error.code === 'string' ? error.code : undefined;
  }
}