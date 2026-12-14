import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PrismaModule } from '../../shared/infrastructure/database/prisma/prisma.module.js';
import { AuthService } from './application/auth.service.js';
import { AuthController } from './interface/http/auth.controller.js';
import { JwtAuthGuard } from './interface/http/jwt-auth.guard.js';
import { RolesGuard } from './interface/http/roles.guard.js';

@Module({
  imports: [PrismaModule, JwtModule.register({})],
  controllers: [AuthController],
  providers: [AuthService, JwtAuthGuard, RolesGuard],
  exports: [JwtAuthGuard, RolesGuard],
})
export class AuthModule {}