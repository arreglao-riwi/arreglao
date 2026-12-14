import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../domain/user-role.js';

export const ROLES_KEY = 'auth:roles';

export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);