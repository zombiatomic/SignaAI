-- =============================================================================
-- Signa AI – Migración 0007: Datos iniciales técnicos no sensibles
-- =============================================================================
-- Contiene ÚNICAMENTE el catálogo maestro de roles autenticados del sistema.
-- Prohibiciones verificadas (Prompt 07 Sec. 14):
--   - Cero participantes reales ni seudónimos sintéticos de investigación.
--   - Cero consentimientos falsos.
--   - Cero muestras LSEC inventadas ni imágenes de otras lenguas de señas.
--   - Cero métricas de precisión ficticias ni modelos inexistentes.
--   - Cero credenciales administrativas predeterminadas.
-- =============================================================================

INSERT INTO public.roles (id, codigo, nombre, descripcion)
VALUES
  (
    1,
    'APR01',
    'Aprendiz',
    'Usuario autenticado que practica LSEC, consulta su progreso personal y gestiona sus datos personales (ARCO+P).'
  ),
  (
    2,
    'ESP01',
    'Especialista en LSEC',
    'Persona acreditada en Lengua de Señas Ecuatoriana autorizada para supervisar capturas, validar muestras y gestionar contenidos educativos.'
  ),
  (
    3,
    'ADM01',
    'Administrador',
    'Responsable de gobernanza de usuarios, versionamiento de datasets, promoción/rollback de modelos, métricas experimentales y auditoría.'
  )
ON CONFLICT (codigo) DO NOTHING;
