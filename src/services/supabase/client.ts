import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import {
  resolveSupabaseConfig,
  type SupabaseConfigurationState,
  type SupabaseEnvInput,
} from '../../config/supabaseConfig';
import type { Database } from '../../types/database';

export type SignaSupabaseClient = SupabaseClient<Database>;

let cachedClient: SignaSupabaseClient | null = null;
let cachedSignature: string | null = null;

/**
 * Crea un cliente Supabase tipado para Signa AI.
 * En Entrega 1.2 se desactiva la persistencia automática de sesión mientras no
 * se implementen los flujos definitivos de autenticación de la Entrega 1.3.
 */
export function createSignaSupabaseClient(url: string, publicKey: string): SignaSupabaseClient {
  return createClient<Database>(url, publicKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
    global: {
      headers: {
        'x-signa-client': 'signa-ai-web-1.2',
      },
    },
  });
}

export function getSupabaseStatus(env?: SupabaseEnvInput): SupabaseConfigurationState {
  return resolveSupabaseConfig(env);
}

/**
 * Devuelve la instancia singleton del cliente Supabase si la configuración pública
 * es válida, o `null` cuando el entorno todavía no tiene backend configurado.
 */
export function getSupabaseClient(env?: SupabaseEnvInput): SignaSupabaseClient | null {
  const config = resolveSupabaseConfig(env);
  if (!config.isConfigured || !config.url || !config.publicKey) {
    return null;
  }

  const signature = `${config.url}::${config.publicKey}`;
  if (!cachedClient || cachedSignature !== signature) {
    cachedClient = createSignaSupabaseClient(config.url, config.publicKey);
    cachedSignature = signature;
  }

  return cachedClient;
}

export function resetSupabaseClientCache(): void {
  cachedClient = null;
  cachedSignature = null;
}
