# Checklist Integral de Calidad y Seguridad (`checklist_calidad.md`) – Signa AI

**Proyecto:** Signa AI  
**Uso:** Lista de verificación obligatoria por entrega y antes de la demostración académica final (Fase 8). Cada ítem distingue su estado real vigente tras el cierre formal de la Entrega 1.2 (`f803370`) y el reajuste a prototipo funcional académico (Prompt 07.8; ver [22_reajuste_alcance_prototipo_academico.md](22_reajuste_alcance_prototipo_academico.md)). **No se declara certificación para producción.**

---

## 1. Calidad de Código
- [x] TypeScript en modo estricto (`strict: true`, `noUncheckedIndexedAccess: true`) con 0 errores (`npm run typecheck`). *(Verificado en `ae98759`)*
- [x] ESLint + `typescript-eslint` + `eslint-plugin-jsx-a11y` con 0 errores y 0 advertencias (`npm run lint`). *(Verificado en `ae98759`)*
- [x] Formato homogéneo verificado con Prettier (`npm run format:check`). *(Verificado en `ae98759`)*
- [x] Arquitectura modular sin lógica de IA ni peticiones de red en componentes visuales puros (`src/components/ui/`). *(Verificado en `ae98759`)*
- [x] Compilación de producción limpia sin errores (`npm run build`). *(Verificado en `ae98759`)*

## 2. Pruebas Unitarias
- [x] Suite Vitest `4.1.12` + React Testing Library operativa (`npm run test`: 7 archivos, 43/43 pruebas aprobadas — 24 frontend + 10 unitarias con mocks de servicios Supabase + 9 auditorías estáticas de migraciones SQL cubriendo `SQL-01`–`SQL-07`). *(Verificado en Prompt 07.7)*
- [ ] Pruebas unitarias de paridad numérica del Esquema Canónico `v1` (Python vs. TypeScript ≤ $10^{-5}$). *(Pendiente – Entrega 2.3)*
- [ ] Pruebas unitarias del estabilizador temporal, enfriamiento y rechazo de predicciones inciertas. *(Pendiente – Entrega 5.2)*

## 3. Pruebas de Integración
- [x] Integración de enrutamiento público, guardias de rutas protegidas, contexto de tema y borrador de aviso de privacidad probados en RTL. *(Verificado en `ae98759`)*
- [x] Integración real en Supabase `signa-ai-dev` (PostgreSQL 17.12): 8 migraciones sincronizadas, 21/21 tablas con RLS, 4 buckets privados sin SVG ni `UPDATE`, 9/9 pruebas reales multi-rol históricas (`2f7de1b`), `negative_rls_checks.sql` (exit 0) y 5/5 pruebas anónimas reales revalidadas con `vitest@4.1.12` (`f803370`). *(Nota de cierre: las 4 pruebas autenticadas no fueron repetidas bajo Vitest 4 y quedan pendientes si se activan los flujos opcionales de autenticación; escenarios `LIM-01`–`LIM-05` permanecen pendientes en entorno desechable aislado)*
- [ ] Integración de `CameraController` + `HandLandmarker` local + `OnnxModelRunner` con verificación SHA-256. *(Pendiente – Fases 2 y 5)*
- [ ] Sincronización diferida idempotente de progreso educativo al recuperar conectividad. *(Pendiente – Fase 7)*

## 4. Pruebas E2E (Navegador Real)
- [x] Suite Playwright Chromium independiente (`npm run test:e2e`: 5/5 suites aprobadas). *(Verificado en `ae98759`)*
- [x] Verificación de modal de privacidad (`Escape` sin aceptar, rechazo, aceptación, foco atrapado). *(Verificado en `ae98759`)*
- [x] Verificación de 0 errores de consola y 0 peticiones de red externas en modo frontend. *(Verificado en `ae98759`)*
- [ ] Flujos E2E completos de autenticación, captura `PAR01`, validación `ESP01`, práctica `APR01` y administración `ADM01`. *(Pendiente – Entregas 1.3, 3.2, 6.2, 8.1)*

## 5. Seguridad
- [x] Cero claves privadas, credenciales o secretos en el repositorio y `.gitignore` configurado. *(Verificado)*
- [x] Las 8 rutas protegidas permanecen bloqueadas frente a manipulación directa de URL. *(Verificado en Vitest y Playwright)*
- [x] Auditoría `npm audit` / `npm audit --json` / `npm audit --omit=dev` con **0 vulnerabilidades totales** (`0` críticas, `0` altas, `0` moderadas, `0` bajas) y `npm ci` reproducible tras resolver `T1.2-03` actualizando `vitest` de `3.2.7` a `4.1.12` sin `--force` (eliminando `tinypool` y corrigiendo `GHSA-82fw-gwwq-j7x9`, `GHSA-qxg6-89mg-rqv8`, `GHSA-5gmw-xhrv-c9v3` y `GHSA-85c8-ppgw-ccpr`). *(Verificado en Prompt 07.7)*
- [x] Row Level Security (RLS) activado en las 21 tablas y validado en vivo sobre `signa-ai-dev` mediante `negative_rls_checks.sql` y 9/9 pruebas reales multi-rol (`anon`, `APR01-A`, `APR01-B`, `ESP01`, `ADM01`, `suspendido`). *(Verificado en Entrega 1.2; auditoría integral final en Entrega 8.2)*
- [x] 4 buckets privados (`recursos-educativos`, `recursos-pendientes`, `muestras-privadas`, `modelos-ia`) verificados en vivo sin SVG ni `UPDATE`, anti-sustitución `DELETE`+`INSERT` y URL firmada temporal (`300 s ≤ 15 min`). *(Verificado en Entrega 1.2; expiración y uso real en Entrega 3.3 y 8.2)*
- [x] Tabla `auditoria_administrativa` protegida contra `INSERT`/`UPDATE`/`DELETE` directos por API/triggers verificada en vivo (`signa-ai-dev`); cabeceras HTTPS/CSP en producción pendientes para Entrega 8.5. *(Verificado parcialmente en Entrega 1.2)*

## 6. Privacidad LOPDP (Ecuador)
- [x] Aviso de privacidad preliminar visible antes del reconocimiento y sin auto-activación de cámara (`RN02`). *(Verificado en `b37db6c`/`ae98759`)*
- [x] 0 llamadas a cámara/micrófono y 0 almacenamiento de PII en `localStorage`/`sessionStorage`. *(Verificado en Playwright)*
- [x] Separación documental de los 5 actos de autorización y carácter explícito de borrador jurídico. *(Verificado)*
- [ ] Validación jurídica institucional LOPDP (`G31-06`) y designación del Responsable del Tratamiento (`G31-07`). *(Bloqueado – Compuerta 3.1)*
- [ ] Registro formal de consentimientos granulares `PAR01` (solo adultos ≥ 18 años), seudonimización `PART-XXXX` y atención operativa de derechos ARCO+P. *(Pendiente – Entregas 1.3 y 3.2)*
- [ ] Comprobación de 0 envíos de video/landmarks en 10 min de reconocimiento real continuo. *(Pendiente – Fases 2, 5 y 8.2)*

## 7. Accesibilidad (Objetivo WCAG 2.2 Nivel AA)
- [x] Pruebas automatizadas `axe-core` (`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`) con **0 violaciones** en todas las rutas, modal, modo claro y modo oscuro. *(Verificado en `ae98759`)*
- [x] `SkipLink`, foco visible, `useFocusTrap`, región desplazable enfocable en modal, exactamente un `<h1>` por ruta, controles ≥ 44 px y `prefers-reduced-motion`. *(Verificado en `ae98759`)*
- [x] Ningún estado depende exclusivamente del sonido o del color; alternativa visual "Pantalla grande" operativa. *(Verificado)*
- [ ] Auditoría manual completa con lectores de pantalla reales (NVDA/VoiceOver), navegación completa solo por teclado y evaluación con personas sordas usuarias de LSEC. *(Pendiente – Fase 8; no se declara conformidad definitiva WCAG 2.2 AA todavía)*

## 8. Rendimiento
- [x] Bundle inicial optimizado (`dist/assets/*.css` 42.96 kB · `*.js` 376.36 kB, gzip 110.55 kB, 0 secretos reales) y eliminación de FOUC en modo oscuro. *(Verificado en Prompt 07.7)*
- [ ] Tasa de visión artificial ≥ 15 FPS escritorio / ≥ 10 FPS móvil gama media con control adaptativo. *(Pendiente – Fase 2)*
- [ ] Inferencia ONNX mediana ≤ 30 ms, tiempo estabilizado ≤ 1.000 ms, peso modelo ≤ 5 MB y caché offline ≤ 35 MB. *(Pendiente – Fases 4, 5 y 7)*

## 9. Evaluación del Modelo de IA *(Pendiente – Fase 4)*
- [ ] Dataset congelado SemVer con 100% muestras aprobadas por `ESP01` y 0 fuga de participantes/sesiones (`RN16`).
- [ ] Comparación reproducible (semilla fija) de Random Forest, SVM y MLP con `StratifiedGroupKFold`.
- [ ] Calibración de probabilidades (ECE/Brier) y rechazo combinado ($\tau_{conf}$, $\tau_{margen}$, $\tau_{entropia}$) evaluado en `OOD-Test`.
- [ ] Evaluación única en `test` hold-out (metas: Accuracy/Precision/Recall/F1 macro ≥ 85%, F1 por clase ≥ 75%, FAR ≤ 10%, FRR ≤ 12%).
- [ ] Paridad numérica Python vs. ONNX Runtime Web ≤ $10^{-4}$ y verificación SHA-256.

## 10. Compatibilidad Móvil
- [x] Responsive real verificado en Playwright en `360×800`, `390×844`, `768×1024`, `1024×768` y `1440×900 px` sin desbordamiento horizontal. *(Verificado en `ae98759`)*
- [ ] Pruebas en dispositivos físicos reales (Android e iOS) validando cámara `playsInline`, cambio frontal/trasera, memoria WASM (`numThreads=1`) y TTS. *(Pendiente – Fases 2, 5 y 7.4)*

## 11. Funcionamiento Offline *(Pendiente – Fase 7)*
- [x] Preparación inicial PWA (`manifest.webmanifest`, `favicon.svg`, iconos `192`/`512`, tipografía local-first). *(Verificado en `6f2b5cc`)*
- [ ] Precaché de shell, MediaPipe WASM/`.task`, modelo ONNX activo y biblioteca básica en Service Worker + `Dexie.js`.
- [ ] Reconocimiento y mensajes verificados en modo avión real con degradación elegante de funciones cloud y TTS local.

## 12. Revisión Humana Obligatoria
- [x] Aprobación condicional de Fase 0 (Prompt 03), aprobación de Entrega 1.1 + Refinamiento visual (`ae98759`) y aprobación de alineación SDD (`526873f` en Prompt 07). *(Evidencia registrada en `bitacora_ia.md`)*
- [x] Resolución controlada de vulnerabilidades de desarrollo en `vitest` (`T1.2-03`, `0` vulnerabilidades en `npm audit` y `npm ci` exitoso, `f803370`).
- [x] Aprobación humana formal de cierre de la Entrega 1.2 (Prompt 07.8, sin certificar producción).
- [ ] Aprobación humana del reajuste de alcance a prototipo funcional académico (`22_reajuste_alcance_prototipo_academico.md`) y autorización de la siguiente entrega (Entrega 1.3 reducida + Fase 2).
- [ ] Revisión lingüística por especialista acreditado `ESP01` y revisión jurídica LOPDP antes de cualquier captura real (`G31-05`–`G31-07`).
- [ ] Evaluación de usabilidad proporcional al prototipo académico y revisión manual de accesibilidad (Entrega 8.4 / `LIM-09`).
