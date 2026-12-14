import { Request } from 'express';
import { UserRole } from '../../domain/user-role.js';

export type AuthPrincipal = {
  user_id: string;
  role: UserRole;
};

export type AuthenticatedRequest = Request & {
  user: AuthPrincipal;
  cookies?: Record<string, string>;
};