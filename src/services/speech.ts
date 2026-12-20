export interface SelectedSpeechVoiceInfo {
  name: string;
  lang: string;
  localService: boolean;
}

export type SpeechSpeakStatus =
  | { ok: true; voice: SelectedSpeechVoiceInfo | null }
  | {
      ok: false;
      code: 'UNSUPPORTED' | 'EMPTY_TEXT' | 'NO_VOICES' | 'PLAYBACK_ERROR';
      message: string;
    };

export interface SpeakTextOptions {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

const SPANISH_LANG_PRIORITY = ['es-ec', 'es-419', 'es-mx', 'es-co', 'es-pe', 'es-es'];

export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.speechSynthesis?.speak === 'function' &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function getAvailableSpeechVoices(): SpeechSynthesisVoice[] {
  if (!isSpeechSynthesisSupported()) {
    return [];
  }
  try {
    return window.speechSynthesis.getVoices() ?? [];
  } catch {
    return [];
  }
}

/**
 * Selecciona la mejor voz disponible priorizando:
 * 1) Idioma español (es-EC, español latinoamericano, es-ES, cualquier es*).
 * 2) Voces locales del dispositivo (`localService === true`) sobre voces remotas.
 */
export function selectPreferredSpanishVoice(
  voices: readonly SpeechSynthesisVoice[],
): SpeechSynthesisVoice | null {
  if (voices.length === 0) {
    return null;
  }

  const spanishVoices = voices.filter((voice) => voice.lang.toLowerCase().startsWith('es'));
  const pool = spanishVoices.length > 0 ? spanishVoices : [...voices];

  const rankVoice = (voice: SpeechSynthesisVoice): number => {
    const lang = voice.lang.toLowerCase();
    const localBonus = voice.localService ? 1000 : 0;
    const priorityIdx = SPANISH_LANG_PRIORITY.findIndex(
      (prefix) => lang === prefix || lang.startsWith(`${prefix}-`),
    );
    const langScore =
      priorityIdx >= 0
        ? (SPANISH_LANG_PRIORITY.length - priorityIdx) * 10
        : lang.startsWith('es')
          ? 5
          : 0;
    const defaultBonus = voice.default ? 1 : 0;
    return localBonus + langScore + defaultBonus;
  };

  return [...pool].sort((a, b) => rankVoice(b) - rankVoice(a))[0] ?? null;
}

export function stopSpeechSynthesis(): void {
  if (!isSpeechSynthesisSupported()) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignorar errores de limpieza del navegador
  }
}

/**
 * Reproduce un texto mediante la Web Speech API del navegador sin solicitar micrófono
 * ni utilizar servicios externos de IA o claves API.
 */
export function speakMessageText(text: string, options: SpeakTextOptions = {}): SpeechSpeakStatus {
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return {
      ok: false,
      code: 'EMPTY_TEXT',
      message: 'Escribe o confirma al menos una letra antes de reproducir el mensaje por voz.',
    };
  }

  if (!isSpeechSynthesisSupported()) {
    return {
      ok: false,
      code: 'UNSUPPORTED',
      message:
        'Tu navegador no es compatible con la síntesis de voz (Web Speech API). Puedes usar «Pantalla grande» como alternativa visual.',
    };
  }

  const voices = getAvailableSpeechVoices();
  const selectedVoice = selectPreferredSpanishVoice(voices);

  if (voices.length === 0) {
    return {
      ok: false,
      code: 'NO_VOICES',
      message:
        'No se detectaron voces disponibles en este dispositivo. Puedes usar «Pantalla grande» para mostrar el mensaje visualmente.',
    };
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(trimmed);
    utterance.lang = selectedVoice?.lang || 'es-EC';
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    utterance.rate = 0.95;

    utterance.onstart = () => {
      options.onStart?.();
    };
    utterance.onend = () => {
      options.onEnd?.();
    };
    utterance.onerror = () => {
      options.onError?.(
        'No fue posible completar la reproducción de voz en este navegador. Usa «Pantalla grande» como respaldo visual.',
      );
    };

    window.speechSynthesis.speak(utterance);

    return {
      ok: true,
      voice: selectedVoice
        ? {
            name: selectedVoice.name,
            lang: selectedVoice.lang,
            localService: Boolean(selectedVoice.localService),
          }
        : null,
    };
  } catch {
    return {
      ok: false,
      code: 'PLAYBACK_ERROR',
      message:
        'Ocurrió un error al iniciar la reproducción de voz. Puedes mostrar el mensaje con «Pantalla grande».',
    };
  }
}
