export const ROLES = {
  SYSTEM_ADMIN: "SYSTEM_ADMIN",
  SITE_ADMIN: "SITE_ADMIN",
  USER: "USER",
} as const;

export type RoleType = (typeof ROLES)[keyof typeof ROLES];

export const ROLE_LABELS: Record<RoleType, string> = {
  SYSTEM_ADMIN: "시스템 관리자",
  SITE_ADMIN: "사이트 관리자",
  USER: "사용자",
};

export interface RoutePermission {
  path: string;
  allowedRoles: RoleType[];
}

export const ROUTE_PERMISSIONS: RoutePermission[] = [
  {
    path: "/dashboard",
    allowedRoles: [ROLES.SYSTEM_ADMIN, ROLES.SITE_ADMIN, ROLES.USER],
  },
  { path: "/layouts", allowedRoles: [ROLES.SYSTEM_ADMIN] },
  { path: "/components", allowedRoles: [ROLES.SYSTEM_ADMIN] },
  {
    path: "/sites",
    allowedRoles: [ROLES.SYSTEM_ADMIN, ROLES.SITE_ADMIN],
  },
  { path: "/users", allowedRoles: [ROLES.SYSTEM_ADMIN] },
  { path: "/common-codes", allowedRoles: [ROLES.SYSTEM_ADMIN] },
  { path: "/logs", allowedRoles: [ROLES.SYSTEM_ADMIN] },
];

export function hasAccess(role: string, path: string): boolean {
  const permission = ROUTE_PERMISSIONS.find((p) => path.startsWith(p.path));
  if (!permission) return true;
  return permission.allowedRoles.includes(role as RoleType);
}
