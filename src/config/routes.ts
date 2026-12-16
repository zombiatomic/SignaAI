import type { NavItem, ProtectedRouteConfig } from '@/types/navigation';

export const PUBLIC_ROUTES = {
  home: '/',
  recognition: '/reconocimiento',
  library: '/biblioteca',
  learning: '/aprender',
  privacy: '/privacidad',
  about: '/acerca-de',
  login: '/login',
  register: '/registro',
} as const;

export const MAIN_NAV_ITEMS: NavItem[] = [
  { label: 'Inicio', to: PUBLIC_ROUTES.home },
  { label: 'Reconocimiento', to: PUBLIC_ROUTES.recognition },
  { label: 'Biblioteca', to: PUBLIC_ROUTES.library },
  { label: 'Aprender', to: PUBLIC_ROUTES.learning },
  { label: 'Privacidad', to: PUBLIC_ROUTES.privacy },
  { label: 'Acerca de', to: PUBLIC_ROUTES.about },
];

export const PROTECTED_ROUTES: ProtectedRouteConfig[] = [
  {
    path: '/aprendiz',
    title: 'Panel del aprendiz',
    requiredRoles: ['APR01'],
    phaseReference: 'Entregas 1.3 y 6.3',
    description:
      'Seguimiento de progreso y práctica personalizada para usuarios autenticados con rol APR01.',
  },
  {
    path: '/especialista',
    title: 'Panel del especialista en LSEC',
    requiredRoles: ['ESP01'],
    phaseReference: 'Entregas 1.3 y 3.2',
    description: 'Centro de trabajo para especialistas acreditados en Lengua de Señas Ecuatoriana.',
  },
  {
    path: '/especialista/dataset',
    title: 'Captura de muestras para dataset',
    requiredRoles: ['ESP01'],
    phaseReference: 'Entrega 3.2 (bloqueada por Compuerta 3.1)',
    description:
      'Módulo supervisado de captura de muestras autorizadas de participantes adultos (PAR01).',
  },
  {
    path: '/especialista/validacion',
    title: 'Validación lingüística de muestras y etiquetas',
    requiredRoles: ['ESP01'],
    phaseReference: 'Entrega 3.3',
    description: 'Revisión y dictamen técnico-lingüístico de muestras de LSEC por ESP01.',
  },
  {
    path: '/admin',
    title: 'Panel administrativo',
    requiredRoles: ['ADM01'],
    phaseReference: 'Entregas 1.3 y 6.3',
    description: 'Gobernanza del sistema, auditoría y supervisión operativa para rol ADM01.',
  },
  {
    path: '/admin/modelos',
    title: 'Gestión de versiones de modelos ONNX',
    requiredRoles: ['ADM01'],
    phaseReference: 'Entregas 4.4 y 6.3',
    description: 'Registro, verificación SHA-256, activación y reversión de modelos entrenados.',
  },
  {
    path: '/admin/metricas',
    title: 'Métricas experimentales de IA',
    requiredRoles: ['ADM01'],
    phaseReference: 'Entregas 4.3 y 6.3',
    description: 'Consulta comparativa de métricas reales de evaluación sin datos simulados.',
  },
  {
    path: '/admin/usuarios',
    title: 'Gestión de usuarios, roles y permisos',
    requiredRoles: ['ADM01'],
    phaseReference: 'Entrega 1.3',
    description: 'Acreditación controlada de especialistas y administración segura de cuentas.',
  },
];
