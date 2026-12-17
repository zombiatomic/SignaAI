-- =============================================================================
-- Signa AI – Migración 0001: Extensiones y esquema interno privado
-- =============================================================================
-- Propósito:
--   1. Habilitar pgcrypto para generación segura de UUIDs (gen_random_uuid()).
--   2. Crear el esquema privado `private_signa` (NO expuesto por PostgREST)
--      para funciones internas de autorización, Compuerta 3.1 y auditoría.
-- Restricciones:
--   - No se utilizan sentencias destructivas (sin DROP/TRUNCATE).
--   - No se crean ENUMs rígidos para `esquema_caracteristicas_version` con el
--     fin de mantener evolucionable la hipótesis experimental v1 (133 vars).
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

CREATE SCHEMA IF NOT EXISTS private_signa;

REVOKE ALL ON SCHEMA private_signa FROM PUBLIC;
REVOKE ALL ON SCHEMA private_signa FROM anon;
REVOKE ALL ON SCHEMA private_signa FROM authenticated;

COMMENT ON SCHEMA private_signa IS
  'Esquema interno no expuesto por la API pública para helpers de seguridad RLS, Compuerta 3.1 y auditoría controlada de Signa AI.';
