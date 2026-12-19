# Protocolo Reproducible de Captura de Muestras LSEC (`Signa AI LSEC Dataset v1`)

> **Estado:** **DISEÑO OPERATIVO — NO EJECUTAR HASTA LA APERTURA FORMAL DE LA COMPUERTA TEMPRANA 3.1.**  
> **Contrato técnico reutilizado sin cambios:** `signa_lsec_features_v2` (`132 float32`) con `@mediapipe/tasks-vision@1.4.0`.

---

## 1. Condiciones Previas Obligatorias
1. Compuerta Temprana 3.1 formalmente abierta (`G31-05`, `G31-06` y `G31-07` resueltos).
2. Participante adulto ($\ge 18$ años) con consentimiento informado firmado y resguardado fuera del sistema de entrenamiento, y código seudonimizado asignado (`PART-XXXX`).
3. Ambiente controlado y variado entre sesiones:
   - **Iluminación:** luz frontal o difusa suficiente para distinguir articulaciones sin contraluz intenso ni sombras duras; variar iluminación/fondo entre **Sesión 1** y **Sesión 2** para evitar sobreajuste a un único entorno.
   - **Distancia y encuadre:** mano(s) completamente visibles dentro del cuadro, ocupando ~20 %–50 % del alto útil de imagen (evitando `DEGENERATE_SCALE` y recortes de dedos); cámara estable a la altura aproximada del pecho/hombros.
   - **Orientación de cámara:** entrada `<video>` sin espejar hacia el detector (espejado exclusivamente visual en vista previa); prohibido rotar artificialmente el fotograma.

---

## 2. Procedimiento Reproducible de Captura (10 Pasos por Repetición)

1. **Verificar autorización y consentimiento:** confirmar que el código `PART-XXXX` cuenta con consentimiento activo y no revocado.
2. **Seleccionar participante y sesión:** elegir `participant_id` (`PART-XXXX`) y `session_id` (`S01` o `S02`) en la herramienta interna.
3. **Seleccionar clase validada:** elegir `class_id` perteneciente exclusivamente al catálogo aprobado por `ESP01` (o clase negativa `OOD_*` en el bloque OOD).
4. **Adoptar posición neutra:** manos relajadas abajo o fuera del espacio de señado (sin formar la seña).
5. **Realizar la seña:** formar la configuración estática LSEC validada siguiendo la guía visual/instrucciones aprobadas por `ESP01`.
6. **Comprobar estabilidad y calidad:** esperar a que el indicador visual estabilizado muestre **«Vector válido»** (sin `DUPLICATE_HANDEDNESS`, `AMBIGUOUS_HANDEDNESS`, `DEGENERATE_SCALE` ni coordenadas no finitas).
7. **Capturar un vector válido y actual:** disparar la captura tomando **exactamente un (1) vector instantáneo válido vigente** (`latestFeatureVectorRef.current` recién emitido en el fotograma actual).
8. **Confirmar correspondencia entre seña y etiqueta:** verificación activa por una persona competente (ver Sección 4 del Diseño de Herramienta) de que la postura ejecutada corresponde genuinamente a la clase LSEC seleccionada.
9. **Aceptar o descartar:** confirmar el guardado del vector en el lote de sesión o descartarlo si hubo error de postura, desenfoque o duda.
10. **Regresar a posición neutra antes de repetir:** bajar/relajar la mano y variar sutilmente posición/distancia en el espacio neutro antes de iniciar la siguiente repetición (`repetition_id + 1`).

### Reglas estrictas de integridad de muestra
- **Prohibido contabilizar fotogramas consecutivos** de una misma ejecución inmóvil como repeticiones independientes (genera fuga temporal y sobreestimación artificial).
- **Prohibido reutilizar vectores obsoletos o rechazados** (`latestFeatureVectorRef.current === null` bloquea el botón de captura).
- **No guardar imágenes, rostros ni videos crudos** por defecto (`RN08`).

---

## 3. Política de Mano Dominante (Diestros y Zurdos) sin Modificar `v2`
El contrato `signa_lsec_features_v2` mantiene ranuras fijas (`Left` índices `0..62`, `Right` índices `63..125`). Para cubrir usuarios diestros y zurdos **sin alterar el contrato `v2`**:
1. Registrar obligatoriamente el atributo **`hand_used`** (`left`, `right` o `both`) en cada fila del dataset.
2. Permitir que cada participante firme con su **mano dominante natural** según valide `ESP01`.
3. **Prohibido aplicar reflejos horizontales automáticos** ni aumentaciones sintéticas sobre coordenadas que puedan invertir la orientación espacial o alterar el significado lingüístico en LSEC.
4. Si en el escenario mínimo exploratorio (`6` participantes) predominan personas diestras y no hay suficiente representación zurda, **documentar explícitamente la cobertura por `hand_used` como limitación experimental** en lugar de inventar muestras espejadas; si `ESP01` confirma que las señas unimanuales seleccionadas son simétricas en LSEC y se cuenta con participantes zurdos (o ejecuciones voluntarias válidas de ambas manos aprobadas por `ESP01`), equilibrar la cobertura y reportar métricas desagregadas por `hand_used`.

---

## 4. Captura de Ejemplos Negativos / Fuera de Distribución (`OOD`)
Para calibrar el futuro rechazo OOD (Fase 4–5) sin contaminar el conjunto de prueba:
- Capturar ejemplos `OOD` en bloques separados por participante y finalidad:
  - **`OOD-Val`** (desde participantes de desarrollo, para calibrar umbrales $\tau_{conf}$, $\tau_{margen}$, $\tau_{entropia}$).
  - **`OOD-Test`** (desde participantes del hold-out de prueba, evaluado **una sola vez** al final).
- Incluir gestos reales no pertenecientes al vocabulario validado: mano abierta en reposo/transición, señalamiento casual, puño genérico distinto a las clases aprobadas, dos manos superpuestas o letras excluidas, verificando que no dupliquen ninguna clase objetivo.
