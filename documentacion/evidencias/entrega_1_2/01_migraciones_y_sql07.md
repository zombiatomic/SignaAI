# Evidencia 01 – Migraciones Aplicadas y Corrección Forward-Only SQL-07

**Proyecto:** Signa AI  
**Proyecto Supabase remoto (solo dev/pruebas):** `signa-ai-dev` (`ref: evlyjvhsvrngvrfefvfm`, región `us-west-2`)  
**Motor remoto:** PostgreSQL `17.12.0.009` (`ga`) · PostgREST `17.2` · Supabase CLI `3.7.0`  
**Fecha:** `2026-12-17` *(sin credenciales, contraseñas ni tokens)*

---

## 1. Error Original SQL-07 Detectado en Ejecución Real

- **Identificador:** `SQL-07`
- **Clasificación:** Defecto funcional bloqueante para la validación autenticada (no se declara vulnerabilidad explotable).
- **Código de error PostgreSQL 17:** `ERROR 42883: function pg_catalog.nullif(text, unknown) does not exist`
- **Función afectada:** `private_signa.fn_guard_perfiles_usuarios()` (creada en `20261217000400_functions_and_triggers.sql`).
- **Causa raíz:** `NULLIF(a, b)` es una expresión sintáctica reservada de SQL, no una función invocable bajo `pg_catalog.nullif(...)`. PL/pgSQL valida dichas expresiones en tiempo de ejecución, por lo que el `db push` inicial pasó y el fallo emergió al ejecutar el primer `UPDATE` sobre `public.perfiles_usuarios`.
- **Verificación de ausencia de otros casos:** `Select-String` sobre `supabase/migrations/*.sql` confirmó que ninguna otra función ni migración contenía expresiones SQL mal calificadas.

---

## 2. Simulación (`--dry-run`) y Aplicación Real de Migración Forward-Only `000750`

### Simulación (`npx --yes supabase@3.7.0 db push --remote --dry-run`)
```text
DRY RUN: migrations will *not* be pushed to the database.
Would push these migrations:
 • 20261217000750_fix_nullif_perfiles_guard.sql
```

### Aplicación real (`npx --yes supabase@3.7.0 db push --remote --yes`)
```text
Applying migration 20261217000750_fix_nullif_perfiles_guard.sql...
Finished supabase db push.
```

---

## 3. Historial Remoto Sincronizado (8/8 Migraciones)

Ejecutado `npx --yes supabase@3.7.0 migration list --remote`:

| # | Local | Remoto | Archivo |
|---:|---|---|---|
| 1 | `20261217000100` | `20261217000100` | `20261217000100_extensions_and_types.sql` |
| 2 | `20261217000200` | `20261217000200` | `20261217000200_tables_and_relations.sql` |
| 3 | `20261217000300` | `20261217000300` | `20261217000300_constraints_and_indexes.sql` |
| 4 | `20261217000400` | `20261217000400` | `20261217000400_functions_and_triggers.sql` |
| 5 | `20261217000500` | `20261217000500` | `20261217000500_rls_policies.sql` |
| 6 | `20261217000600` | `20261217000600` | `20261217000600_storage_buckets_and_policies.sql` |
| 7 | `20261217000700` | `20261217000700` | `20261217000700_seed_technical_catalog.sql` |
| 8 | `20261217000750` | `20261217000750` | `20261217000750_fix_nullif_perfiles_guard.sql` |

*(Ninguna de las 7 migraciones históricas fue modificada; la migración opcional `0008` de métricas IA no fue ejecutada).*

---

## 4. Verificación Efectiva de Atributos de Seguridad Post-Corrección (`pg_get_functiondef`)

```json
{
  "has_pg_catalog_nullif": false,
  "has_sql_nullif": true,
  "owner": "postgres",
  "prosecdef": true,
  "proconfig": ["search_path=\"\""],
  "acl": ["postgres=X/postgres"],
  "migrations_count": 8
}
```
