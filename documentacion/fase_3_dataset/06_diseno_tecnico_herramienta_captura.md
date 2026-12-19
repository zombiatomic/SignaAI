# Diseño Técnico de la Herramienta Interna de Captura (`Entrega 3.2 futura`)

> **Estado:** **SOLO DISEÑO TÉCNICO — NO IMPLEMENTADA EN ESTA ENTREGA.**  
> **Restricción:** Su implementación y habilitación permanecen bloqueadas hasta la apertura formal de la Compuerta Temprana 3.1 y autorización expresa del propietario.

---

## 1. Principio de Diseño (Sencillez Académica y Reutilización Total)
Construir en una entrega futura una vista interna acotada (p. ej. modo de captura local accesible solo tras desbloquear Compuerta 3.1, sin sobreingeniería ni dependencias nuevas) que **reutilice íntegramente** la infraestructura ya validada en Fase 2 (`1cbcb4a`):
- **Cámara local:** `cameraController.ts` y `useCameraController.ts` (`getUserMedia({ video: true, audio: false })`, liberación inmediata de pistas).
- **Visión artificial local:** `handLandmarkerService.ts` (`@mediapipe/tasks-vision@1.4.0`, WASM y `.task` locales) + `landmarkRenderer.ts`.
- **Extracción y contrato activo:** `extractHandFeatures` (`featureExtractor.ts`) + `featureContract.v2.json` (`signa_lsec_features_v2`, `132 float32`) + `validateFeatureVector` sin modificaciones.
- **Estabilidad visual e integridad:** `extractionVisualStabilizer.ts` (`useHandLandmarkerLoop.ts`), manteniendo separación estricta entre estado visual estabilizado y vector técnico instantáneo (`latestFeatureVectorRef`).

---

## 2. Capacidades Funcionales Requeridas

| Módulo / Control | Comportamiento especificado |
| :--- | :--- |
| **Selector de participante y sesión** | Campo/lista para elegir `participant_id` seudonimizado (`PART-XXXX`, validado por patrón, nunca nombres reales) y `session_id` (`S01`, `S02`, …). |
| **Selector de clase validada** | Lista generada exclusivamente desde el catálogo aprobado por `ESP01` (más categoría separada `OOD`). |
| **Panel de instrucciones de realización** | Muestra glosa, número de manos esperado y notas lingüísticas autorizadas por `ESP01` para la clase seleccionada. |
| **Monitor de detección y calidad** | Reutiliza el panel de cámara/Canvas + indicador permanente `Contrato: 132 float32` + estado visual estabilizado + códigos de rechazo en vivo (`DUPLICATE_HANDEDNESS`, `AMBIGUOUS_HANDEDNESS`, `DEGENERATE_SCALE`, etc.). |
| **Disparo de captura (1 repetición)** | Botón habilitado **únicamente** cuando existe un vector instantáneo válido (`status === 'valid'`, 132 valores finitos, `schemaVersion === 'signa_lsec_features_v2'`). Congela una copia inmutable del vector actual (`Float32Array`) sin guardar imagen ni video. |
| **Confirmación aceptar / descartar** | Tras capturar, exige revisión explícita (**Aceptar muestra** o **Descartar**) y recuerda regresar a posición neutra antes de la siguiente repetición (con temporizador breve o botón de reinicio para impedir ráfagas consecutivas). |
| **Progreso por clase y sesión** | Contadores visibles (`aceptadas / meta` por clase y avance total de la sesión), destacando clases incompletas. |
| **Exportación autorizada** | Genera localmente el archivo CSV numérico (`f000`–`f131` + metadatos seudonimizados) y su manifiesto JSON con hash SHA-256 calculado en navegador (`SubtleCrypto`), sin subir datos automáticamente a servicios externos. |

---

## 3. Mecanismo de Verificación de Etiquetas (Sin Clasificador Previo ni Confianza Ciega en el Usuario)
Dado que aún no existe un clasificador entrenado y no debe dependerse exclusivamente de la autoselección del participante:
1. **Captura supervisada en vivo (mecanismo primario recomendado):** una **persona competente en LSEC (`ESP01`) o el operador entrenado con la guía aprobada por `ESP01`** observa la ejecución real en tiempo real y presiona la confirmación de etiqueta (`quality_status = 'verified_live'`) solo cuando la configuración manual, orientación y número de manos coinciden con la ficha validada.
2. **Doble control en caso de captura asistida por operador:** cuando `ESP01` no pueda estar presente en todas las sesiones:
   - La herramienta marca la muestra provisionalmente como `quality_status = 'pending_linguistic_review'` (no aprobada automáticamente).
   - Se registra una verificación estructural mínima (número de manos detectado compatible con la ficha de la clase).
   - **Auditoria posterior sin rostros:** la herramienta puede renderizar en pantalla una **reconstrucción esquemática 2D/3D exclusivamente del esqueleto de los 21 landmarks normalizados** (cero fotos/rostros) para que `ESP01` revise por lotes o por muestreo las configuraciones capturadas y cambie el estado a `verified_esp01` o `rejected`.
3. **Trazabilidad explícita:** cada fila conserva `quality_status` (`verified_live`, `verified_esp01`, `pending_linguistic_review`, `rejected`), asegurando que en Fase 4 solo se entrenen muestras aprobadas.
