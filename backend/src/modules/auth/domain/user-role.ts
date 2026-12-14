export const UserRole = {
  CLIENT: 'CLIENT',
  PROFESSIONAL: 'PROFESSIONAL',
  ADMIN: 'ADMIN',
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export function isUserRole(role: unknown): role is UserRole {
  return Object.values(UserRole).some((value) => value === role);
}