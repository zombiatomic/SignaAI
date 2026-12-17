export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type RoleCode = 'APR01' | 'ESP01' | 'ADM01';
export type AccountStatus = 'activo' | 'suspendido' | 'eliminado';
export type PrivacyConsentOrigin = 'modal_inicial' | 'registro' | 'configuracion';
export type SignStatus = 'borrador' | 'publicada' | 'archivada';
export type ResourceType = 'imagen' | 'ilustracion' | 'guia_textual';
export type DifficultyLevel = 'basico' | 'intermedio';
export type ExerciseType = 'reconocimiento_camara' | 'identificacion_visual';
export type MasteryLevel = 'inicial' | 'en_progreso' | 'dominada';
export type DominantHand = 'derecha' | 'izquierda' | 'ambidiestra' | 'no_especificada';
export type LsecExperience =
  'usuario_nativo_sordo' | 'interprete_especialista' | 'aprendiz_avanzado' | 'otro';
export type ParticipantStatus = 'activo' | 'retirado';
export type ParticipationConsentType =
  'investigacion_academica' | 'captura_landmarks' | 'almacenamiento_imagen_privada';
export type LightingCondition = 'alta' | 'media' | 'baja' | 'natural' | 'artificial';
export type CaptureDistance = 'cerca' | 'media' | 'lejos';
export type CaptureDeviceType = 'desktop' | 'movil_android' | 'movil_ios' | 'tablet';
export type SampleOrigin = 'propia' | 'publica';
export type DetectedHand = 'izquierda' | 'derecha' | 'ambas';
export type SampleValidationStatus =
  'pendiente_validacion' | 'aprobada' | 'rechazada' | 'requiere_revision' | 'revocada_eliminada';
export type ValidationDecision = 'aprobada' | 'rechazada' | 'reetiquetada' | 'requiere_revision';
export type DatasetStatus = 'borrador' | 'congelada' | 'retirada';
export type DatasetPartition = 'train' | 'validation' | 'test';
export type ModelAlgorithm = 'random_forest' | 'svm' | 'mlp' | 'keras_mlp';
export type ModelStatus = 'candidato' | 'activo_produccion' | 'archivado' | 'obsoleto';
export type MetricEvaluationSet =
  'validacion_cruzada' | 'prueba_holdout' | 'desconocidas_ood' | 'benchmark_navegador';
export type AuditAction =
  | 'cambio_rol'
  | 'activar_modelo'
  | 'rollback_modelo'
  | 'congelar_dataset'
  | 'atender_arco'
  | 'suspender_cuenta';
export type DataRightsType =
  | 'acceso'
  | 'rectificacion'
  | 'eliminacion'
  | 'oposicion'
  | 'portabilidad'
  | 'revocacion_consentimiento';
export type DataRightsStatus = 'recibida' | 'en_proceso' | 'completada' | 'rechazada_justificada';

export type StorageBucketName =
  'recursos-educativos' | 'recursos-pendientes' | 'muestras-privadas' | 'modelos-ia';

/**
 * Contrato estructurado de calibración IA dentro de `entorno_ejecucion_json`
 * (ver discrepancia documentada entre 08_modelo_datos.md y 10_estrategia_inteligencia_artificial.md).
 */
export interface ModelCalibrationMetrics {
  readonly ece?: number;
  readonly brier_score?: number;
}

/**
 * Contrato de manifiesto público del modelo ONNX activo.
 */
export interface PublicModelManifest {
  readonly clases?: string[];
  readonly esquema_caracteristicas_version?: string;
  readonly umbral_entropia?: number;
  readonly ruta_manifiesto_storage?: string;
  readonly [key: string]: Json | undefined;
}

export interface PublicCategoryRecord {
  readonly id: string;
  readonly slug: string;
  readonly nombre: string;
  readonly descripcion: string;
  readonly orden_visual: number;
  readonly activa: boolean;
}

export interface PublicSignCatalogRecord {
  readonly id: string;
  readonly categoria_id: string;
  readonly categoria_slug: string;
  readonly categoria_nombre: string;
  readonly codigo_clase: string;
  readonly etiqueta_es: string;
  readonly descripcion_postura: string;
  readonly numero_manos: 1 | 2;
  readonly es_estatica_validada: boolean;
  readonly referencia_lsec: string;
  readonly habilitada_para_ia: boolean;
}

export interface PublicEducationalResourceRecord {
  readonly id: string;
  readonly sena_id: string;
  readonly tipo_recurso: ResourceType;
  readonly ruta_storage: string | null;
  readonly texto_alternativo: string;
  readonly creditos_licencia: string;
  readonly orden: number;
}

export interface PublicActiveModelRecord {
  readonly id: string;
  readonly version_semver: string;
  readonly algoritmo: ModelAlgorithm;
  readonly esquema_caracteristicas_version: string;
  readonly umbral_confianza: number;
  readonly umbral_margen: number;
  readonly ruta_onnx_storage: string;
  readonly manifiesto_clases_json: PublicModelManifest;
  readonly tamano_bytes: number;
  readonly checksum_sha256: string;
  readonly activado_en: string | null;
}

export interface Database {
  public: {
    Tables: {
      roles: {
        Row: {
          id: number;
          codigo: RoleCode;
          nombre: string;
          descripcion: string;
          creado_en: string;
        };
        Insert: {
          id: number;
          codigo: RoleCode;
          nombre: string;
          descripcion: string;
          creado_en?: string;
        };
        Update: {
          id?: number;
          codigo?: RoleCode;
          nombre?: string;
          descripcion?: string;
          creado_en?: string;
        };
        Relationships: [];
      };
      perfiles_usuarios: {
        Row: {
          id: string;
          rol_id: number;
          nombre_visible: string;
          estado_cuenta: AccountStatus;
          referencia_acreditacion_esp: string | null;
          preferencias_accesibilidad: Json;
          creado_en: string;
          actualizado_en: string;
        };
        Insert: {
          id: string;
          rol_id: number;
          nombre_visible: string;
          estado_cuenta?: AccountStatus;
          referencia_acreditacion_esp?: string | null;
          preferencias_accesibilidad?: Json;
          creado_en?: string;
          actualizado_en?: string;
        };
        Update: {
          id?: string;
          rol_id?: number;
          nombre_visible?: string;
          estado_cuenta?: AccountStatus;
          referencia_acreditacion_esp?: string | null;
          preferencias_accesibilidad?: Json;
          creado_en?: string;
          actualizado_en?: string;
        };
        Relationships: [];
      };
      consentimientos_privacidad: {
        Row: {
          id: string;
          usuario_id: string;
          version_aviso: string;
          aceptado: boolean;
          fecha_registro: string;
          origen: PrivacyConsentOrigin;
        };
        Insert: {
          id?: string;
          usuario_id: string;
          version_aviso: string;
          aceptado: boolean;
          fecha_registro?: string;
          origen: PrivacyConsentOrigin;
        };
        Update: {
          id?: string;
          usuario_id?: string;
          version_aviso?: string;
          aceptado?: boolean;
          fecha_registro?: string;
          origen?: PrivacyConsentOrigin;
        };
        Relationships: [];
      };
      categorias_senas: {
        Row: {
          id: string;
          slug: string;
          nombre: string;
          descripcion: string;
          orden_visual: number;
          activa: boolean;
          creado_en: string;
        };
        Insert: {
          id?: string;
          slug: string;
          nombre: string;
          descripcion?: string;
          orden_visual?: number;
          activa?: boolean;
          creado_en?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          nombre?: string;
          descripcion?: string;
          orden_visual?: number;
          activa?: boolean;
          creado_en?: string;
        };
        Relationships: [];
      };
      catalogo_senas: {
        Row: {
          id: string;
          categoria_id: string;
          codigo_clase: string;
          etiqueta_es: string;
          descripcion_postura: string;
          numero_manos: 1 | 2;
          es_estatica_validada: boolean;
          referencia_lsec: string;
          habilitada_para_ia: boolean;
          estado: SignStatus;
          validada_por: string | null;
          creado_en: string;
          actualizado_en: string;
        };
        Insert: {
          id?: string;
          categoria_id: string;
          codigo_clase: string;
          etiqueta_es: string;
          descripcion_postura?: string;
          numero_manos: 1 | 2;
          es_estatica_validada?: boolean;
          referencia_lsec?: string;
          habilitada_para_ia?: boolean;
          estado?: SignStatus;
          validada_por?: string | null;
          creado_en?: string;
          actualizado_en?: string;
        };
        Update: {
          id?: string;
          categoria_id?: string;
          codigo_clase?: string;
          etiqueta_es?: string;
          descripcion_postura?: string;
          numero_manos?: 1 | 2;
          es_estatica_validada?: boolean;
          referencia_lsec?: string;
          habilitada_para_ia?: boolean;
          estado?: SignStatus;
          validada_por?: string | null;
          creado_en?: string;
          actualizado_en?: string;
        };
        Relationships: [];
      };
      recursos_educativos: {
        Row: {
          id: string;
          sena_id: string;
          tipo_recurso: ResourceType;
          ruta_storage: string | null;
          texto_alternativo: string;
          creditos_licencia: string;
          orden: number;
          publicado: boolean;
          creado_por: string;
          creado_en: string;
        };
        Insert: {
          id?: string;
          sena_id: string;
          tipo_recurso: ResourceType;
          ruta_storage?: string | null;
          texto_alternativo?: string;
          creditos_licencia?: string;
          orden?: number;
          publicado?: boolean;
          creado_por: string;
          creado_en?: string;
        };
        Update: {
          id?: string;
          sena_id?: string;
          tipo_recurso?: ResourceType;
          ruta_storage?: string | null;
          texto_alternativo?: string;
          creditos_licencia?: string;
          orden?: number;
          publicado?: boolean;
          creado_por?: string;
          creado_en?: string;
        };
        Relationships: [];
      };
      ejercicios_aprendizaje: {
        Row: {
          id: string;
          sena_id: string;
          titulo: string;
          instruccion: string;
          nivel_dificultad: DifficultyLevel;
          tipo_ejercicio: ExerciseType;
          activo: boolean;
          creado_por: string;
          creado_en: string;
        };
        Insert: {
          id?: string;
          sena_id: string;
          titulo: string;
          instruccion: string;
          nivel_dificultad: DifficultyLevel;
          tipo_ejercicio: ExerciseType;
          activo?: boolean;
          creado_por: string;
          creado_en?: string;
        };
        Update: {
          id?: string;
          sena_id?: string;
          titulo?: string;
          instruccion?: string;
          nivel_dificultad?: DifficultyLevel;
          tipo_ejercicio?: ExerciseType;
          activo?: boolean;
          creado_por?: string;
          creado_en?: string;
        };
        Relationships: [];
      };
      resultados_ejercicios: {
        Row: {
          id: string;
          usuario_id: string;
          ejercicio_id: string;
          acertado: boolean;
          intentos: number;
          confianza_alcanzada: number | null;
          uso_pista: boolean;
          duracion_segundos: number;
          completado_en: string;
          id_local_sincronizacion: string;
        };
        Insert: {
          id?: string;
          usuario_id: string;
          ejercicio_id: string;
          acertado: boolean;
          intentos?: number;
          confianza_alcanzada?: number | null;
          uso_pista?: boolean;
          duracion_segundos?: number;
          completado_en?: string;
          id_local_sincronizacion?: string;
        };
        Update: {
          id?: string;
          usuario_id?: string;
          ejercicio_id?: string;
          acertado?: boolean;
          intentos?: number;
          confianza_alcanzada?: number | null;
          uso_pista?: boolean;
          duracion_segundos?: number;
          completado_en?: string;
          id_local_sincronizacion?: string;
        };
        Relationships: [];
      };
      progreso_aprendizaje: {
        Row: {
          usuario_id: string;
          sena_id: string;
          total_intentos: number;
          total_aciertos: number;
          tasa_acierto: number;
          nivel_dominio: MasteryLevel;
          ultima_practica_en: string;
        };
        Insert: {
          usuario_id: string;
          sena_id: string;
          total_intentos?: number;
          total_aciertos?: number;
          tasa_acierto?: number;
          nivel_dominio?: MasteryLevel;
          ultima_practica_en?: string;
        };
        Update: {
          usuario_id?: string;
          sena_id?: string;
          total_intentos?: number;
          total_aciertos?: number;
          tasa_acierto?: number;
          nivel_dominio?: MasteryLevel;
          ultima_practica_en?: string;
        };
        Relationships: [];
      };
      historial_mensajes: {
        Row: {
          id: string;
          usuario_id: string;
          contenido_texto: string;
          etiqueta_opcional: string | null;
          creado_en: string;
        };
        Insert: {
          id?: string;
          usuario_id: string;
          contenido_texto: string;
          etiqueta_opcional?: string | null;
          creado_en?: string;
        };
        Update: {
          id?: string;
          usuario_id?: string;
          contenido_texto?: string;
          etiqueta_opcional?: string | null;
          creado_en?: string;
        };
        Relationships: [];
      };
      participantes_investigacion: {
        Row: {
          id: string;
          codigo_seudonimo: string;
          es_mayor_edad: boolean;
          mano_dominante: DominantHand;
          experiencia_lsec: LsecExperience;
          estado: ParticipantStatus;
          registrado_por: string;
          creado_en: string;
        };
        Insert: {
          id?: string;
          codigo_seudonimo: string;
          es_mayor_edad: boolean;
          mano_dominante?: DominantHand;
          experiencia_lsec?: LsecExperience;
          estado?: ParticipantStatus;
          registrado_por: string;
          creado_en?: string;
        };
        Update: {
          id?: string;
          codigo_seudonimo?: string;
          es_mayor_edad?: boolean;
          mano_dominante?: DominantHand;
          experiencia_lsec?: LsecExperience;
          estado?: ParticipantStatus;
          registrado_por?: string;
          creado_en?: string;
        };
        Relationships: [];
      };
      consentimientos_participacion: {
        Row: {
          id: string;
          participante_id: string;
          tipo_consentimiento: ParticipationConsentType;
          version_documento: string;
          otorgado: boolean;
          fecha_otorgamiento: string;
          fecha_revocacion: string | null;
          referencia_respaldo: string;
          registrado_por: string;
        };
        Insert: {
          id?: string;
          participante_id: string;
          tipo_consentimiento: ParticipationConsentType;
          version_documento: string;
          otorgado: boolean;
          fecha_otorgamiento?: string;
          fecha_revocacion?: string | null;
          referencia_respaldo: string;
          registrado_por: string;
        };
        Update: {
          id?: string;
          participante_id?: string;
          tipo_consentimiento?: ParticipationConsentType;
          version_documento?: string;
          otorgado?: boolean;
          fecha_otorgamiento?: string;
          fecha_revocacion?: string | null;
          referencia_respaldo?: string;
          registrado_por?: string;
        };
        Relationships: [];
      };
      sesiones_captura: {
        Row: {
          id: string;
          participante_id: string;
          especialista_id: string;
          condicion_iluminacion: LightingCondition;
          distancia_aproximada: CaptureDistance;
          tipo_dispositivo: CaptureDeviceType;
          resolucion_camara: string;
          observaciones: string;
          iniciada_en: string;
          finalizada_en: string | null;
        };
        Insert: {
          id?: string;
          participante_id: string;
          especialista_id: string;
          condicion_iluminacion: LightingCondition;
          distancia_aproximada: CaptureDistance;
          tipo_dispositivo: CaptureDeviceType;
          resolucion_camara?: string;
          observaciones?: string;
          iniciada_en?: string;
          finalizada_en?: string | null;
        };
        Update: {
          id?: string;
          participante_id?: string;
          especialista_id?: string;
          condicion_iluminacion?: LightingCondition;
          distancia_aproximada?: CaptureDistance;
          tipo_dispositivo?: CaptureDeviceType;
          resolucion_camara?: string;
          observaciones?: string;
          iniciada_en?: string;
          finalizada_en?: string | null;
        };
        Relationships: [];
      };
      muestras_entrenamiento: {
        Row: {
          id: string;
          origen: SampleOrigin;
          fuente_publica_ref: string | null;
          sesion_id: string | null;
          participante_id: string | null;
          codigo_firmante_externo: string | null;
          firmante_verificado: boolean;
          sena_id: string;
          mano_detectada: DetectedHand;
          esquema_caracteristicas_version: string;
          landmarks_json: Json | null;
          confianza_deteccion_mp: number | null;
          ruta_media_privada: string | null;
          hash_contenido: string;
          estado_validacion: SampleValidationStatus;
          creado_en: string;
        };
        Insert: {
          id?: string;
          origen: SampleOrigin;
          fuente_publica_ref?: string | null;
          sesion_id?: string | null;
          participante_id?: string | null;
          codigo_firmante_externo?: string | null;
          firmante_verificado?: boolean;
          sena_id: string;
          mano_detectada: DetectedHand;
          esquema_caracteristicas_version?: string;
          landmarks_json?: Json | null;
          confianza_deteccion_mp?: number | null;
          ruta_media_privada?: string | null;
          hash_contenido: string;
          estado_validacion?: SampleValidationStatus;
          creado_en?: string;
        };
        Update: {
          id?: string;
          origen?: SampleOrigin;
          fuente_publica_ref?: string | null;
          sesion_id?: string | null;
          participante_id?: string | null;
          codigo_firmante_externo?: string | null;
          firmante_verificado?: boolean;
          sena_id?: string;
          mano_detectada?: DetectedHand;
          esquema_caracteristicas_version?: string;
          landmarks_json?: Json | null;
          confianza_deteccion_mp?: number | null;
          ruta_media_privada?: string | null;
          hash_contenido?: string;
          estado_validacion?: SampleValidationStatus;
          creado_en?: string;
        };
        Relationships: [];
      };
      validaciones_muestras: {
        Row: {
          id: string;
          muestra_id: string;
          especialista_id: string;
          decision: ValidationDecision;
          sena_anterior_id: string | null;
          sena_asignada_id: string;
          motivo_rechazo: string | null;
          observacion: string;
          validado_en: string;
        };
        Insert: {
          id?: string;
          muestra_id: string;
          especialista_id: string;
          decision: ValidationDecision;
          sena_anterior_id?: string | null;
          sena_asignada_id: string;
          motivo_rechazo?: string | null;
          observacion?: string;
          validado_en?: string;
        };
        Update: {
          id?: string;
          muestra_id?: string;
          especialista_id?: string;
          decision?: ValidationDecision;
          sena_anterior_id?: string | null;
          sena_asignada_id?: string;
          motivo_rechazo?: string | null;
          observacion?: string;
          validado_en?: string;
        };
        Relationships: [];
      };
      versiones_dataset: {
        Row: {
          id: string;
          version_semver: string;
          descripcion: string;
          fuentes_incluidas: Json;
          total_clases: number;
          total_muestras: number;
          total_participantes: number;
          estrategia_particion: string;
          checksum_sha256: string | null;
          estado: DatasetStatus;
          creado_por: string;
          creado_en: string;
          congelado_en: string | null;
        };
        Insert: {
          id?: string;
          version_semver: string;
          descripcion?: string;
          fuentes_incluidas?: Json;
          total_clases?: number;
          total_muestras?: number;
          total_participantes?: number;
          estrategia_particion: string;
          checksum_sha256?: string | null;
          estado?: DatasetStatus;
          creado_por: string;
          creado_en?: string;
          congelado_en?: string | null;
        };
        Update: {
          id?: string;
          version_semver?: string;
          descripcion?: string;
          fuentes_incluidas?: Json;
          total_clases?: number;
          total_muestras?: number;
          total_participantes?: number;
          estrategia_particion?: string;
          checksum_sha256?: string | null;
          estado?: DatasetStatus;
          creado_por?: string;
          creado_en?: string;
          congelado_en?: string | null;
        };
        Relationships: [];
      };
      dataset_muestras: {
        Row: {
          version_dataset_id: string;
          muestra_id: string;
          particion: DatasetPartition;
          grupo_participante: string;
        };
        Insert: {
          version_dataset_id: string;
          muestra_id: string;
          particion: DatasetPartition;
          grupo_participante: string;
        };
        Update: {
          version_dataset_id?: string;
          muestra_id?: string;
          particion?: DatasetPartition;
          grupo_participante?: string;
        };
        Relationships: [];
      };
      versiones_modelo: {
        Row: {
          id: string;
          version_semver: string;
          version_dataset_id: string;
          algoritmo: ModelAlgorithm;
          esquema_caracteristicas_version: string;
          hiperparametros_json: Json;
          semilla_aleatoria: number;
          umbral_confianza: number;
          umbral_margen: number;
          ruta_onnx_storage: string;
          manifiesto_clases_json: Json;
          tamano_bytes: number;
          checksum_sha256: string;
          estado: ModelStatus;
          registrado_por: string;
          creado_en: string;
          activado_en: string | null;
        };
        Insert: {
          id?: string;
          version_semver: string;
          version_dataset_id: string;
          algoritmo: ModelAlgorithm;
          esquema_caracteristicas_version?: string;
          hiperparametros_json?: Json;
          semilla_aleatoria: number;
          umbral_confianza: number;
          umbral_margen: number;
          ruta_onnx_storage: string;
          manifiesto_clases_json: Json;
          tamano_bytes: number;
          checksum_sha256: string;
          estado?: ModelStatus;
          registrado_por: string;
          creado_en?: string;
          activado_en?: string | null;
        };
        Update: {
          id?: string;
          version_semver?: string;
          version_dataset_id?: string;
          algoritmo?: ModelAlgorithm;
          esquema_caracteristicas_version?: string;
          hiperparametros_json?: Json;
          semilla_aleatoria?: number;
          umbral_confianza?: number;
          umbral_margen?: number;
          ruta_onnx_storage?: string;
          manifiesto_clases_json?: Json;
          tamano_bytes?: number;
          checksum_sha256?: string;
          estado?: ModelStatus;
          registrado_por?: string;
          creado_en?: string;
          activado_en?: string | null;
        };
        Relationships: [];
      };
      metricas_experimentales: {
        Row: {
          id: string;
          version_modelo_id: string;
          conjunto_evaluado: MetricEvaluationSet;
          accuracy: number | null;
          precision_macro: number | null;
          recall_macro: number | null;
          f1_macro: number | null;
          tasa_aceptacion_desconocidas_far: number | null;
          tasa_rechazo_validas_frr: number | null;
          latencia_inferencia_ms: number | null;
          tiempo_total_reconocimiento_ms: number | null;
          matriz_confusion_json: Json;
          metricas_por_clase_json: Json;
          entorno_ejecucion_json: Json;
          registrado_en: string;
        };
        Insert: {
          id?: string;
          version_modelo_id: string;
          conjunto_evaluado: MetricEvaluationSet;
          accuracy?: number | null;
          precision_macro?: number | null;
          recall_macro?: number | null;
          f1_macro?: number | null;
          tasa_aceptacion_desconocidas_far?: number | null;
          tasa_rechazo_validas_frr?: number | null;
          latencia_inferencia_ms?: number | null;
          tiempo_total_reconocimiento_ms?: number | null;
          matriz_confusion_json?: Json;
          metricas_por_clase_json?: Json;
          entorno_ejecucion_json?: Json;
          registrado_en?: string;
        };
        Update: {
          id?: string;
          version_modelo_id?: string;
          conjunto_evaluado?: MetricEvaluationSet;
          accuracy?: number | null;
          precision_macro?: number | null;
          recall_macro?: number | null;
          f1_macro?: number | null;
          tasa_aceptacion_desconocidas_far?: number | null;
          tasa_rechazo_validas_frr?: number | null;
          latencia_inferencia_ms?: number | null;
          tiempo_total_reconocimiento_ms?: number | null;
          matriz_confusion_json?: Json;
          metricas_por_clase_json?: Json;
          entorno_ejecucion_json?: Json;
          registrado_en?: string;
        };
        Relationships: [];
      };
      auditoria_administrativa: {
        Row: {
          id: string;
          actor_usuario_id: string;
          accion: AuditAction;
          entidad_afectada: string;
          entidad_id: string;
          detalle_json: Json;
          motivo: string;
          registrado_en: string;
        };
        Insert: {
          id?: string;
          actor_usuario_id: string;
          accion: AuditAction;
          entidad_afectada: string;
          entidad_id: string;
          detalle_json?: Json;
          motivo: string;
          registrado_en?: string;
        };
        Update: {
          id?: string;
          actor_usuario_id?: string;
          accion?: AuditAction;
          entidad_afectada?: string;
          entidad_id?: string;
          detalle_json?: Json;
          motivo?: string;
          registrado_en?: string;
        };
        Relationships: [];
      };
      solicitudes_derechos_datos: {
        Row: {
          id: string;
          codigo_seguimiento: string;
          usuario_id: string | null;
          participante_id: string | null;
          tipo_derecho: DataRightsType;
          estado: DataRightsStatus;
          resumen_resolucion: string | null;
          atendida_por: string | null;
          solicitada_en: string;
          resuelta_en: string | null;
        };
        Insert: {
          id?: string;
          codigo_seguimiento: string;
          usuario_id?: string | null;
          participante_id?: string | null;
          tipo_derecho: DataRightsType;
          estado?: DataRightsStatus;
          resumen_resolucion?: string | null;
          atendida_por?: string | null;
          solicitada_en?: string;
          resuelta_en?: string | null;
        };
        Update: {
          id?: string;
          codigo_seguimiento?: string;
          usuario_id?: string | null;
          participante_id?: string | null;
          tipo_derecho?: DataRightsType;
          estado?: DataRightsStatus;
          resumen_resolucion?: string | null;
          atendida_por?: string | null;
          solicitada_en?: string;
          resuelta_en?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      v_catalogo_senas_publico: {
        Row: PublicSignCatalogRecord;
        Relationships: [];
      };
      v_recursos_educativos_publicos: {
        Row: PublicEducationalResourceRecord;
        Relationships: [];
      };
      v_modelo_activo_publico: {
        Row: PublicActiveModelRecord;
        Relationships: [];
      };
    };
    Functions: {
      admin_actualizar_rol_usuario: {
        Args: {
          p_usuario_id: string;
          p_nuevo_rol_codigo: RoleCode;
          p_motivo: string;
          p_referencia_acreditacion_esp?: string | null;
        };
        Returns: undefined;
      };
      admin_cambiar_estado_cuenta: {
        Args: {
          p_usuario_id: string;
          p_nuevo_estado: AccountStatus;
          p_motivo: string;
        };
        Returns: undefined;
      };
      especialista_validar_muestra: {
        Args: {
          p_muestra_id: string;
          p_decision: ValidationDecision;
          p_sena_asignada_id: string;
          p_motivo_rechazo?: string | null;
          p_observacion?: string;
        };
        Returns: string;
      };
      admin_congelar_dataset: {
        Args: {
          p_version_dataset_id: string;
          p_checksum_sha256: string;
          p_motivo: string;
        };
        Returns: undefined;
      };
      admin_activar_modelo: {
        Args: {
          p_version_modelo_id: string;
          p_motivo: string;
        };
        Returns: undefined;
      };
      admin_rollback_modelo: {
        Args: {
          p_version_modelo_id: string;
          p_motivo: string;
        };
        Returns: undefined;
      };
      admin_atender_solicitud_arco: {
        Args: {
          p_solicitud_id: string;
          p_nuevo_estado: Exclude<DataRightsStatus, 'recibida'>;
          p_resumen_resolucion: string;
          p_motivo: string;
        };
        Returns: undefined;
      };
      admin_revocar_participante_muestras: {
        Args: {
          p_participante_id: string;
          p_motivo: string;
        };
        Returns: number;
      };
      staff_listar_catalogo_senas: {
        Args: Record<PropertyKey, never>;
        Returns: Database['public']['Tables']['catalogo_senas']['Row'][];
      };
      staff_listar_recursos_educativos: {
        Args: Record<PropertyKey, never>;
        Returns: Database['public']['Tables']['recursos_educativos']['Row'][];
      };
      staff_listar_versiones_modelo: {
        Args: Record<PropertyKey, never>;
        Returns: Database['public']['Tables']['versiones_modelo']['Row'][];
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
