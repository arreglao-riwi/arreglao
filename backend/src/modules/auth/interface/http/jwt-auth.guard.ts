import {
  CanActivate,
  ExecutionContext,
  Injectable,
  InternalServerErrorException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AuthenticatedRequest } from './authenticated-request.js';
import { isUserRole } from '../../domain/user-role.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    const [scheme, token] = typeof authorization === 'string' ? authorization.split(' ') : [];

    if (scheme !== 'Bearer' || !token) {
      throw new UnauthorizedException('A Bearer token is required');
    }

    const secret = this.configService.get<string>('JWT_SECRET');
    if (!secret || secret.length < 32) {
      throw new InternalServerErrorException('JWT_SECRET must be at least 32 characters long');
    }

    try {
      const payload = await this.jwtService.verifyAsync<{
        user_id?: unknown;
        role?: unknown;
      }>(token, { secret });

      if (typeof payload.user_id !== 'string' || !isUserRole(payload.role)) {
        throw new UnauthorizedException('The token does not contain a valid identity');
      }

      request.user = { user_id: payload.user_id, role: payload.role };
      return true;
    } catch {
      throw new UnauthorizedException('Invalid or expired token');
    }
  }
}