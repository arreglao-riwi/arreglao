import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../domain/user-role.js';
import { RolesGuard } from './roles.guard.js';

describe('RolesGuard', () => {
  it('allows a principal whose role matches route metadata', () => {
    const request = { user: { user_id: 'user-id', role: UserRole.PROFESSIONAL } };
    const reflector = { getAllAndOverride: () => [UserRole.PROFESSIONAL] } as unknown as Reflector;
    const context = {
      getHandler: vi.fn(),
      getClass: vi.fn(),
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;

    expect(new RolesGuard(reflector).canActivate(context)).toBe(true);
  });

  it('denies a principal whose role does not match route metadata', () => {
    const request = { user: { user_id: 'user-id', role: UserRole.CLIENT } };
    const reflector = { getAllAndOverride: () => [UserRole.ADMIN] } as unknown as Reflector;
    const context = {
      getHandler: vi.fn(),
      getClass: vi.fn(),
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext;

    expect(() => new RolesGuard(reflector).canActivate(context)).toThrow(ForbiddenException);
  });
});