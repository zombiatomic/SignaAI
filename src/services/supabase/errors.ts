export type BackendErrorCode =
  | 'NOT_CONFIGURED'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'VALIDATION'
  | 'GATE_3_1_LOCKED'
  | 'NETWORK'
  | 'UNKNOWN';

export interface BackendServiceError {
  readonly code: BackendErrorCode;
  readonly message: string;
  readonly retryable: boolean;
}

export type BackendServiceResult<T> =
  | { readonly ok: true; readonly data: T }
  | { readonly ok: false; readonly error: BackendServiceError };

export function createNotConfiguredError(details?: readonly string[]): BackendServiceError {
  const hint =
    details && details.length > 0
      ? ` ${details[0]}`
      : ' Configura VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY en tu entorno local.';

  return {
    code: 'NOT_CONFIGURED',
    message: `El servicio de datos remoto aún no está configurado en este entorno.${hint}`,
    retryable: false,
  };
}

export function createValidationError(message: string): BackendServiceError {
  return {
    code: 'VALIDATION',
    message,
    retryable: false,
  };
}

interface RawSupabaseErrorLike {
  readonly code?: string;
  readonly message?: string;
  readonly status?: number;
}

/**
 * Traduce errores de PostgREST / PostgreSQL / Storage a mensajes seguros en
 * español claro sin exponer consultas SQL, tablas internas ni detalles sensibles.
 */
export function mapBackendError(rawError: unknown): BackendServiceError {
  if (!rawError || typeof rawError !== 'object') {
    return {
      code: 'UNKNOWN',
      message: 'No fue posible completar la consulta con el servicio de datos.',
      retryable: true,
    };
  }

  const err = rawError as RawSupabaseErrorLike;
  const code = err.code ?? '';
  const message = err.message ?? '';
  const status = err.status;

  if (message.includes('COMPUERTA_3_1_ACTIVA')) {
    return {
      code: 'GATE_3_1_LOCKED',
      message:
        'La operación de investigación está deshabilitada mientras permanezca activa la Compuerta Temprana 3.1.',
      retryable: false,
    };
  }

  if (code === '42501' || status === 403) {
    return {
      code: 'FORBIDDEN',
      message: 'No cuentas con permisos autorizados para acceder a este recurso.',
      retryable: false,
    };
  }

  if (status === 401 || code === 'PGRST301') {
    return {
      code: 'UNAUTHORIZED',
      message: 'Se requiere una sesión activa y válida para realizar esta operación.',
      retryable: false,
    };
  }

  if (code === 'PGRST116' || status === 404) {
    return {
      code: 'NOT_FOUND',
      message: 'El recurso solicitado no se encuentra disponible.',
      retryable: false,
    };
  }

  if (code === '22023' || code === '23514' || code === '23505' || code === '23503') {
    return {
      code: 'VALIDATION',
      message: 'Los datos proporcionados no cumplen las reglas de integridad del sistema.',
      retryable: false,
    };
  }

  if (
    message.toLowerCase().includes('failed to fetch') ||
    message.toLowerCase().includes('network')
  ) {
    return {
      code: 'NETWORK',
      message: 'No fue posible establecer conexión con el servicio remoto. Verifica tu red.',
      retryable: true,
    };
  }

  return {
    code: 'UNKNOWN',
    message: 'Ocurrió un error al consultar el servicio remoto. Intenta nuevamente más tarde.',
    retryable: true,
  };
}
