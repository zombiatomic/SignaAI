export type GateItemStatus = 'verificado' | 'verificacion_parcial' | 'pendiente' | 'bloqueado';

export interface Gate31ChecklistItem {
  id: string;
  aspect: string;
  status: GateItemStatus;
  detail: string;
  breakdown?: string[];
}

/**
 * Estado documental vigente de la Compuerta Temprana 3.1 (revisado en Validación Final 1.1).
 * No bloquea el frontend inicial, pero bloquea descargas, capturas reales y entrenamiento.
 */
export const GATE_31_ITEMS: Gate31ChecklistItem[] = [
  {
    id: 'G31-01',
    aspect: 'Disponibilidad de datasets públicos LSEC',
    status: 'pendiente',
    detail:
      'Se identificó AI-Ready Ecuadorian Sign Language Corpus en Zenodo (1.270 videos), pero su contenido estático sigue pendiente de inspección directa (sin descarga autorizada aún).',
  },
  {
    id: 'G31-02',
    aspect:
      'Licencias de uso, derechos sobre muestras y restricciones legales (Zenodo / diccionarios)',
    status: 'verificacion_parcial',
    detail:
      'Una licencia pública declarada en metadatos (CC BY 4.0) NO demuestra automáticamente que todas las muestras puedan usarse sin restricciones para entrenamiento. Se desglosa por dimensión:',
    breakdown: [
      'Licencia declarada en metadatos: CC BY 4.0 verificada en el registro público de Zenodo.',
      'Licencia aplicable a los archivos: Pendiente de inspección directa del archivo LICENSE y metadatos internos (sin descarga autorizada).',
      'Derechos sobre las muestras: Pendiente verificar cesiones de imagen y permisos de los firmantes en los videos.',
      'Compatibilidad lingüística con LSEC: Declarado como LSEC en metadatos; pendiente auditar proporción real de señas estáticas.',
      'Autorización para entrenamiento: Pendiente de dictamen tras revisar archivo de licencia, términos derivados y origen de muestras.',
      'Restricciones de datos personales (LOPDP): Pendiente evaluación jurídica sobre videos con rostros/personas antes de cualquier descarga o uso. Diccionarios CONADIS/FENASEC clasificados estrictamente como referencia educativa (no dataset ML).',
    ],
  },
  {
    id: 'G31-03',
    aspect: 'Compatibilidad lingüística (LSEC estática)',
    status: 'pendiente',
    detail:
      'Pendiente comprobar qué proporción del corpus abierto corresponde a señas estáticas aisladas frente a señas léxicas/oracionales dinámicas.',
  },
  {
    id: 'G31-04',
    aspect: 'Identificación de participantes en fuentes públicas',
    status: 'pendiente',
    detail:
      'Pendiente auditar si el corpus permite identificar firmantes; en caso contrario se aplicará RN16 (prohibido dividir entre train y test).',
  },
  {
    id: 'G31-05',
    aspect: 'Validación del vocabulario preliminar (25 señas) por ESP01',
    status: 'bloqueado',
    detail:
      'Bloqueado hasta designación formal y sesión de dictamen con especialista acreditado en LSEC (ESP01).',
  },
  {
    id: 'G31-06',
    aspect: 'Validación jurídica LOPDP (Ecuador)',
    status: 'bloqueado',
    detail:
      'Textos de aviso de privacidad y consentimiento informado permanecen en estado de borrador pendiente de revisión jurídica institucional.',
  },
  {
    id: 'G31-07',
    aspect: 'Definición del Responsable del Tratamiento',
    status: 'bloqueado',
    detail:
      'Pendiente designación institucional del responsable legal y canal oficial para derechos ARCO+P (no se inventan datos).',
  },
];
