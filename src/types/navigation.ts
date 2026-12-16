export type UserRole = 'USU01' | 'APR01' | 'PAR01' | 'ESP01' | 'ADM01';

export interface NavItem {
  label: string;
  to: string;
  description?: string;
}

export interface ProtectedRouteConfig {
  path: string;
  title: string;
  requiredRoles: Exclude<UserRole, 'USU01' | 'PAR01'>[];
  phaseReference: string;
  description: string;
}
