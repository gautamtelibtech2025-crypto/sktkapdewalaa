import { SetMetadata } from '@nestjs/common';

export type UserRole = 'customer' | 'admin' | 'store_manager' | 'superadmin';
export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
