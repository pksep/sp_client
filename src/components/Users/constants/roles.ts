import type { OptionsObject } from '@pksep/yui';

export enum UserRole {
  admin = 'admin',
  operator = 'operator'
}

export const USER_ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.admin]: 'Администратор',
  [UserRole.operator]: 'Оператор'
};

export const USER_ROLE_OPTIONS: OptionsObject[] = [
  {
    key: UserRole.admin,
    value: USER_ROLE_LABELS[UserRole.admin]
  },
  {
    key: UserRole.operator,
    value: USER_ROLE_LABELS[UserRole.operator]
  }
];

export const normalizeUserRole = (role?: string | null): string | null => {
  if (!role) return null;
  if (role === 'user') return UserRole.operator;

  return role;
};

export const isAdminRole = (role?: string | null): boolean =>
  normalizeUserRole(role) === UserRole.admin;

export const isOperatorRole = (role?: string | null): boolean =>
  normalizeUserRole(role) === UserRole.operator;

export const getUserRoleLabel = (
  role?: string | { name?: string | null } | null
): string => {
  if (!role) return '';
  if (typeof role === 'object') return role.name || '';

  const normalizedRole = normalizeUserRole(role);

  return USER_ROLE_LABELS[normalizedRole as UserRole] || role;
};
