export interface SupabaseEnvInput {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

export type SupabaseKeySource = 'publishable' | 'anon' | 'none';

export interface SupabaseConfigurationState {
  readonly isConfigured: boolean;
  readonly url: string | null;
  readonly publicKey: string | null;
  readonly keySource: SupabaseKeySource;
  readonly issues: readonly string[];
}

const FORBIDDEN_SECRET_PATTERNS: readonly RegExp[] = [
  /service_role/i,
  /^sb_secret_/i,
  /^postgres(ql)?:\/\//i,
];

function isValidSupabaseUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    const isHttps = parsed.protocol === 'https:';
    const isLocalHttp =
      parsed.protocol === 'http:' &&
      (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost');

    return isHttps || isLocalHttp;
  } catch {
    return false;
  }
}

function looksLikeForbiddenSecretKey(rawKey: string): boolean {
  if (FORBIDDEN_SECRET_PATTERNS.some((pattern) => pattern.test(rawKey))) {
    return true;
  }

  // Inspecciona el payload de un JWT estándar únicamente para rechazar claves `service_role`
  const parts = rawKey.split('.');
  if (parts.length === 3 && parts[1]) {
    try {
      const normalized = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
      if (typeof globalThis.atob !== 'function') {
        return false;
      }
      const decoded = globalThis.atob(padded);
      const payload = JSON.parse(decoded) as { role?: unknown };
      if (payload.role === 'service_role') {
        return true;
      }
    } catch {
      // No es un JWT decodificable; se valida como clave publishable estándar
    }
  }

  return false;
}

/**
 * Valida las variables de entorno públicas de Supabase sin lanzar excepciones
 * bloqueantes si el backend aún no está configurado en el entorno local.
 */
export function resolveSupabaseConfig(
  env: SupabaseEnvInput = import.meta.env,
): SupabaseConfigurationState {
  const issues: string[] = [];
  const rawUrl = env.VITE_SUPABASE_URL?.trim() ?? '';
  const publishableKey = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';
  const anonKey = env.VITE_SUPABASE_ANON_KEY?.trim() ?? '';

  const keySource: SupabaseKeySource = publishableKey ? 'publishable' : anonKey ? 'anon' : 'none';
  const rawKey = publishableKey || anonKey;

  if (!rawUrl) {
    issues.push('Falta configurar VITE_SUPABASE_URL.');
  } else if (!isValidSupabaseUrl(rawUrl)) {
    issues.push(
      'VITE_SUPABASE_URL debe ser una URL válida con HTTPS (o localhost en desarrollo local).',
    );
  }

  if (!rawKey) {
    issues.push(
      'Falta configurar VITE_SUPABASE_PUBLISHABLE_KEY (o la alternativa compatible VITE_SUPABASE_ANON_KEY).',
    );
  } else if (looksLikeForbiddenSecretKey(rawKey)) {
    issues.push(
      'Se rechazó una clave con privilegios secretos o service_role en el frontend. Usa únicamente la clave pública publishable/anon.',
    );
  }

  const isConfigured = issues.length === 0 && rawUrl.length > 0 && rawKey.length > 0;

  return {
    isConfigured,
    url: isConfigured ? rawUrl.replace(/\/+$/, '') : null,
    publicKey: isConfigured ? rawKey : null,
    keySource: isConfigured ? keySource : 'none',
    issues,
  };
}
