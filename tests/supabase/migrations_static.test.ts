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
  it('contiene exactamente las 8 migraciones ordenadas (7 base + hotfix SQL-07) sin SQL destructivo', () => {
    const files = readdirSync(MIGRATIONS_DIR)
      .filter((file) => file.endsWith('.sql'))
      .sort();

    expect(files).toHaveLength(8);
    expect(files[0]).toMatch(/extensions_and_types\.sql$/);
    expect(files[1]).toMatch(/tables_and_relations\.sql$/);
    expect(files[2]).toMatch(/constraints_and_indexes\.sql$/);
    expect(files[3]).toMatch(/functions_and_triggers\.sql$/);
    expect(files[4]).toMatch(/rls_policies\.sql$/);
    expect(files[5]).toMatch(/storage_buckets_and_policies\.sql$/);
    expect(files[6]).toMatch(/seed_technical_catalog\.sql$/);
    expect(files[7]).toMatch(/20261217000750_fix_nullif_perfiles_guard\.sql$/);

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
    const fnSql = stripSqlComments(readMigration('functions_and_triggers.sql'));
    const securityDefinerBlocks = fnSql.split(/SECURITY DEFINER/g).slice(1);

    expect(securityDefinerBlocks.length).toBeGreaterThan(15);
    for (const block of securityDefinerBlocks) {
      const header = block.slice(0, 120);
      expect(header).toMatch(/SET search_path = ''/);
    }

    // SQL-01: prohibido confiar en current_user dentro de SECURITY DEFINER
    expect(fnSql).not.toMatch(/\bcurrent_user\b/i);
    expect(fnSql).toContain("current_setting('request.jwt.claim.role', true)");
    expect(fnSql).toContain("current_setting('request.jwt.claims', true)");

    // SQL-02: bloqueos transaccionales de 64 bits con hashtextextended, sin hashtext de 32 bits
    expect(fnSql).not.toMatch(/\bhashtext\s*\(/i);
    expect(fnSql).toContain("pg_catalog.hashtextextended('signa:admin_role_guard', 0)");
    expect(fnSql).toContain("pg_catalog.hashtextextended('signa:modelo_activo_guard', 0)");
    expect(fnSql).toContain("'signa:dataset_muestras:'");

    // SQL-03: restauración segura ante excepciones de signa.internal_rpc y revocación integral en private_signa
    expect(fnSql).toContain("pg_catalog.set_config('signa.internal_rpc', v_prev_rpc_ctx, true)");
    expect(fnSql).toContain(
      'REVOKE ALL ON ALL FUNCTIONS IN SCHEMA private_signa FROM PUBLIC, anon, authenticated;',
    );

    expect(fnSql).toContain('CREATE OR REPLACE FUNCTION private_signa.is_gate31_capture_enabled()');
    expect(fnSql).toMatch(/is_gate31_capture_enabled[\s\S]{0,180}SELECT false;/);
    expect(fnSql).toContain('FUGA_DATOS_RN16');
    expect(fnSql).toContain('AUDITORIA_APPEND_ONLY_RNF04');
  });

  it('cubre SQL-04, SQL-05 y SQL-06 (columnas internas, entropía canónica y protección anti-sustitución)', () => {
    const constraintsSql = stripSqlComments(readMigration('constraints_and_indexes.sql'));
    const fnSql = stripSqlComments(readMigration('functions_and_triggers.sql'));
    const rlsSql = stripSqlComments(readMigration('rls_policies.sql'));
    const storageSql = stripSqlComments(readMigration('storage_buckets_and_policies.sql'));

    // SQL-04: authenticated tampoco recibe SELECT directo sobre columnas internas
    expect(rlsSql).not.toMatch(/GRANT SELECT ON public\.versiones_modelo TO authenticated;/i);
    expect(rlsSql).not.toMatch(/GRANT SELECT ON public\.catalogo_senas TO authenticated;/i);
    expect(rlsSql).not.toMatch(/GRANT SELECT ON public\.recursos_educativos TO authenticated;/i);
    expect(fnSql).toContain('CREATE OR REPLACE FUNCTION public.staff_listar_catalogo_senas()');
    expect(fnSql).toContain('CREATE OR REPLACE FUNCTION public.staff_listar_recursos_educativos()');
    expect(fnSql).toContain('CREATE OR REPLACE FUNCTION public.staff_listar_versiones_modelo()');

    // SQL-05: fuente canónica en manifiesto_clases_json y coherencia con hiperparametros_json
    expect(constraintsSql).toContain('chk_modelo_manifiesto_entropia_json');
    expect(constraintsSql).toContain('chk_modelo_umbral_entropia_coherente');

    // SQL-06: protección en PostgreSQL y Storage contra DELETE + INSERT de artefactos publicados/archivados
    expect(fnSql).toContain('trg_recursos_educativos_guard');
    expect(fnSql).toContain('RECURSO_PUBLICADO_NO_DELETE');
    expect(fnSql).toContain('MODELO_NO_ELIMINABLE_RN18');
    expect(storageSql).toContain("vm.estado IN ('activo_produccion', 'archivado')");
  });

  it('previene regresiones SQL-07 (prohíbe pg_catalog.nullif y pg_catalog.coalesce con excepción histórica acotada a 0004)', () => {
    const files = readdirSync(MIGRATIONS_DIR)
      .filter((file) => file.endsWith('.sql'))
      .sort();
    const historicalException = '20261217000400_functions_and_triggers.sql';

    for (const file of files) {
      const sql = stripSqlComments(readFileSync(join(MIGRATIONS_DIR, file), 'utf-8'));
      expect(sql).not.toMatch(/\bpg_catalog\.coalesce\s*\(/i);
      if (file === historicalException) {
        // Migración histórica inmutable ya aplicada en remoto; cubierta por el hotfix forward-only 000750
        continue;
      }
      expect(sql).not.toMatch(/\bpg_catalog\.nullif\s*\(/i);
    }

    const fixSql = stripSqlComments(readMigration('fix_nullif_perfiles_guard.sql'));
    expect(fixSql).toContain(
      'CREATE OR REPLACE FUNCTION private_signa.fn_guard_perfiles_usuarios()',
    );
    expect(fixSql).toContain('SECURITY DEFINER');
    expect(fixSql).toContain("SET search_path = ''");
    expect(fixSql).toContain(
      "NULLIF(pg_catalog.current_setting('request.jwt.claim.role', true), '')",
    );
    expect(fixSql).toContain("NULLIF(pg_catalog.current_setting('request.jwt.claims', true), '')");
    expect(fixSql).toContain(
      'REVOKE ALL ON FUNCTION private_signa.fn_guard_perfiles_usuarios() FROM PUBLIC, anon, authenticated;',
    );
    expect(fixSql).not.toMatch(/\bcurrent_user\b/i);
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
