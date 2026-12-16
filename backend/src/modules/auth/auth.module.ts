import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from '../../shared/infrastructure/database/prisma/prisma.module.js';
import { AuthCookieService } from './application/auth-cookie.service.js';
import { AuthService } from './application/auth.service.js';
import { AuthController } from './interface/http/auth.controller.js';
import { CsrfGuard } from './interface/http/csrf.guard.js';
import { JwtAuthGuard } from './interface/http/jwt-auth.guard.js';
import { RolesGuard } from './interface/http/roles.guard.js';

@Module({
  imports: [PrismaModule, JwtModule.register({})],
  controllers: [AuthController],
  providers: [AuthCookieService, AuthService, CsrfGuard, JwtAuthGuard, RolesGuard],
  // JwtModule is exported because modules that use JwtAuthGuard must resolve JwtService.
  exports: [AuthCookieService, CsrfGuard, JwtAuthGuard, JwtModule, RolesGuard],
})
export class AuthModule {}