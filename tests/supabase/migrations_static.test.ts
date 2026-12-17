// @vitest-environment node
import { readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * PRUEBAS ESTÁTICAS DE ESTRUCTURA SQL (ARCHIVOS DE MIGRACIÓN).
 * ADVERTENCIA DE RIGOR: El análisis estático de archivos SQL NO demuestra por sí
 * solo el funcionamiento en tiempo de ejecución de PostgreSQL ni de RLS; la
 * validación definitiva requiere ejecutar `npm run test:supabase` y
 * `supabase/verification/negative_rls_checks.sql` contra un entorno Supabase real.
 */

const MIGRATIONS_DIR = resolve(process.cwd(), 'supabase', 'migrations');
const SRC_DIR = resolve(process.cwd(), 'src');

const APPROVED_21_ENTITIES = [
  // Dominio Operativo y Educativo (10)
  'roles',
  'perfiles_usuarios',
  'consentimientos_privacidad',
  'categorias_senas',
  'catalogo_senas',
  'recursos_educativos',
  'ejercicios_aprendizaje',
  'resultados_ejercicios',
  'progreso_aprendizaje',
  'historial_mensajes',
  // Dominio de Investigación, Dataset Híbrido e IA (9)
  'participantes_investigacion',
  'consentimientos_participacion',
  'sesiones_captura',
  'muestras_entrenamiento',
  'validaciones_muestras',
  'versiones_dataset',
  'dataset_muestras',
  'versiones_modelo',
  'metricas_experimentales',
  // Dominio de Gobernanza, Auditoría y LOPDP (2)
  'auditoria_administrativa',
  'solicitudes_derechos_datos',
] as const;

function readMigration(suffix: string): string {
  const files = readdirSync(MIGRATIONS_DIR).sort();
  const match = files.find((file) => file.endsWith(suffix));
  if (!match) {
    throw new Error(`Migración esperada no encontrada: ${suffix}`);
  }
  return readFileSync(join(MIGRATIONS_DIR, match), 'utf-8');
}

function collectSourceFiles(dir: string): string[] {
  const entries = readdirSync(dir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== 'tests') {
        results.push(...collectSourceFiles(fullPath));
      }
    } else if (entry.name.endsWith('.ts') || entry.name.endsWith('.tsx')) {
      results.push(fullPath);
    }
  }
  return results;
}

function stripSqlComments(sql: string): string {
  return sql.replace(/--.*$/gm, '');
}

describe('Auditoría estática de migraciones SQL (no sustituye ejecución real en PostgreSQL)', () => {
  it('contiene exactamente las 7 migraciones ordenadas sin SQL destructivo (DROP TABLE / TRUNCATE)', () => {
    const files = readdirSync(MIGRATIONS_DIR)
      .filter((file) => file.endsWith('.sql'))
      .sort();

    expect(files).toHaveLength(7);
    expect(files[0]).toMatch(/extensions_and_types\.sql$/);
    expect(files[1]).toMatch(/tables_and_relations\.sql$/);
    expect(files[2]).toMatch(/constraints_and_indexes\.sql$/);
    expect(files[3]).toMatch(/functions_and_triggers\.sql$/);
    expect(files[4]).toMatch(/rls_policies\.sql$/);
    expect(files[5]).toMatch(/storage_buckets_and_policies\.sql$/);
    expect(files[6]).toMatch(/seed_technical_catalog\.sql$/);

    for (const file of files) {
      const content = stripSqlComments(readFileSync(join(MIGRATIONS_DIR, file), 'utf-8'));
      expect(content).not.toMatch(/\bDROP\s+TABLE\b/i);
      expect(content).not.toMatch(/\bTRUNCATE\b/i);
    }
  });

  it('crea exactamente las 21 entidades aprobadas (10 operativas + 9 investigación/IA + 2 gobernanza)', () => {
    const tablesSql = readMigration('tables_and_relations.sql');
    const createdTables = [
      ...tablesSql.matchAll(/CREATE TABLE IF NOT EXISTS public\.([a-z0-9_]+)/g),
    ].map((match) => match[1]);

    expect(createdTables).toHaveLength(21);
    expect(new Set(createdTables)).toEqual(new Set(APPROVED_21_ENTITIES));
  });

  it('habilita RLS en las 21 tablas, prohíbe USING(true)/WITH CHECK(true) y separa vistas públicas', () => {
    const rlsSql = stripSqlComments(readMigration('rls_policies.sql'));

    for (const table of APPROVED_21_ENTITIES) {
      expect(rlsSql).toContain(`ALTER TABLE public.${table} ENABLE ROW LEVEL SECURITY;`);
    }

    expect(rlsSql).not.toMatch(/USING\s*\(\s*true\s*\)/i);
    expect(rlsSql).not.toMatch(/WITH\s+CHECK\s*\(\s*true\s*\)/i);
    expect(rlsSql).toContain('CREATE OR REPLACE VIEW public.v_catalogo_senas_publico');
    expect(rlsSql).toContain('CREATE OR REPLACE VIEW public.v_recursos_educativos_publicos');
    expect(rlsSql).toContain('CREATE OR REPLACE VIEW public.v_modelo_activo_publico');
    expect(rlsSql).toContain('WITH (security_invoker = true)');
  });

  it('fija search_path vacío en todas las funciones SECURITY DEFINER y bloquea Compuerta 3.1', () => {
    const fnSql = readMigration('functions_and_triggers.sql');
    const securityDefinerBlocks = fnSql.split(/SECURITY DEFINER/g).slice(1);

    expect(securityDefinerBlocks.length).toBeGreaterThan(10);
    for (const block of securityDefinerBlocks) {
      const header = block.slice(0, 120);
      expect(header).toMatch(/SET search_path = ''/);
    }

    expect(fnSql).toContain('CREATE OR REPLACE FUNCTION private_signa.is_gate31_capture_enabled()');
    expect(fnSql).toMatch(/is_gate31_capture_enabled[\s\S]{0,180}SELECT false;/);
    expect(fnSql).toContain("pg_advisory_xact_lock(hashtext('signa_admin_role_guard'))");
    expect(fnSql).toContain("pg_advisory_xact_lock(hashtext('signa_modelo_activo_guard'))");
    expect(fnSql).toContain('FUGA_DATOS_RN16');
    expect(fnSql).toContain('AUDITORIA_APPEND_ONLY_RNF04');
  });

  it('define 4 buckets privados sin SVG y sin políticas UPDATE de sobreescritura en Storage', () => {
    const storageSql = readMigration('storage_buckets_and_policies.sql');

    expect(storageSql).toContain("'recursos-educativos'");
    expect(storageSql).toContain("'recursos-pendientes'");
    expect(storageSql).toContain("'muestras-privadas'");
    expect(storageSql).toContain("'modelos-ia'");
    expect(storageSql).not.toContain('image/svg+xml');
    expect(storageSql).not.toMatch(/FOR\s+UPDATE/i);
    expect(storageSql).toContain('private_signa.is_gate31_capture_enabled()');
  });

  it('siembra únicamente el catálogo técnico de 3 roles sin participantes, muestras ni credenciales', () => {
    const seedSql = readMigration('seed_technical_catalog.sql');

    expect(seedSql).toContain('INSERT INTO public.roles');
    expect(seedSql).toContain("'APR01'");
    expect(seedSql).toContain("'ESP01'");
    expect(seedSql).toContain("'ADM01'");
    expect(seedSql).not.toMatch(
      /INSERT INTO public\.(perfiles_usuarios|participantes_investigacion|muestras_entrenamiento|versiones_modelo|metricas_experimentales)/i,
    );
  });

  it('verifica ausencia de secretos, claves service_role o URLs reales de producción en src/', () => {
    const sourceFiles = collectSourceFiles(SRC_DIR);
    for (const filePath of sourceFiles) {
      const content = readFileSync(filePath, 'utf-8');
      expect(content).not.toMatch(/sb_secret_[A-Za-z0-9_-]{8,}/);
      expect(content).not.toMatch(/https:\/\/[a-z0-9]{12,}\.supabase\.co/i);
      expect(content).not.toMatch(/SUPABASE_SERVICE_ROLE_KEY\s*=\s*['"][^'"]+['"]/);
    }
  });
});
