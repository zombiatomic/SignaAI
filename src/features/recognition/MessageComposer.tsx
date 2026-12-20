import { useEffect, useId, useState } from 'react';
import { Check, Copy, Delete, Maximize2, Space, Square, Trash2, Volume2 } from 'lucide-react';
import { LiveRegion } from '@/components/accessibility/LiveRegion';
import { Alert, Badge, Button, Card, Modal } from '@/components/ui';
import { copyTextToClipboard } from '@/services/clipboard';
import {
  getAvailableSpeechVoices,
  isSpeechSynthesisSupported,
  selectPreferredSpanishVoice,
  speakMessageText,
  stopSpeechSynthesis,
  type SelectedSpeechVoiceInfo,
} from '@/services/speech';
import { countCharacters, countWords } from '@/utils/text';

export interface MessageComposerProps {
  initialText?: string;
  /** Permite controlar el texto desde RecognitionPage para confirmar letras detectadas. */
  value?: string;
  onChange?: (nextText: string) => void;
}

/**
 * Constructor manual de mensajes con edición, espacio, borrado del último carácter,
 * copia local, limpieza, pantalla grande y reproducción por voz mediante Web Speech API.
 * Nunca guarda mensajes ni historial automáticamente.
 */
export function MessageComposer({ initialText = '', value, onChange }: MessageComposerProps) {
  const [internalMessage, setInternalMessage] = useState(initialText);
  const [copyFeedback, setCopyFeedback] = useState<'idle' | 'copied' | 'error'>('idle');
  const [announcement, setAnnouncement] = useState('');
  const [isLargeViewOpen, setIsLargeViewOpen] = useState(false);

  const [speechSupported] = useState<boolean>(() => isSpeechSynthesisSupported());
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [activeVoiceInfo, setActiveVoiceInfo] = useState<SelectedSpeechVoiceInfo | null>(null);

  const isControlled = value !== undefined;
  const message = isControlled ? value : internalMessage;

  const updateMessage = (next: string) => {
    if (!isControlled) {
      setInternalMessage(next);
    }
    onChange?.(next);
    if (copyFeedback !== 'idle') setCopyFeedback('idle');
    if (speechError !== null) setSpeechError(null);
  };

  // Sincroniza voces disponibles cuando el navegador las carga de forma asíncrona
  useEffect(() => {
    if (!speechSupported) {
      return undefined;
    }

    const refreshVoiceInfo = () => {
      const preferred = selectPreferredSpanishVoice(getAvailableSpeechVoices());
      if (preferred) {
        setActiveVoiceInfo({
          name: preferred.name,
          lang: preferred.lang,
          localService: Boolean(preferred.localService),
        });
      }
    };

    refreshVoiceInfo();
    const synth = window.speechSynthesis;
    if (typeof synth.addEventListener === 'function') {
      synth.addEventListener('voiceschanged', refreshVoiceInfo);
      return () => {
        synth.removeEventListener('voiceschanged', refreshVoiceInfo);
        stopSpeechSynthesis();
      };
    }

    return () => {
      stopSpeechSynthesis();
    };
  }, [speechSupported]);

  const textareaId = useId();
  const hasText = message.trim().length > 0;
  const hasAnyChar = message.length > 0;

  const handleAddSpace = () => {
    updateMessage(`${message} `);
    setAnnouncement('Espacio agregado al mensaje.');
  };

  const handleBackspace = () => {
    if (!hasAnyChar) return;
    const chars = Array.from(message);
    chars.pop();
    updateMessage(chars.join(''));
    setAnnouncement('Último carácter borrado.');
  };

  const handleCopy = async () => {
    const copied = await copyTextToClipboard(message);
    if (copied) {
      setCopyFeedback('copied');
      setAnnouncement('Mensaje copiado al portapapeles.');
      window.setTimeout(() => setCopyFeedback('idle'), 3000);
    } else {
      setCopyFeedback('error');
      setAnnouncement(
        'No fue posible copiar automáticamente. Puedes seleccionar el texto y copiarlo con el teclado.',
      );
    }
  };

  const handleClear = () => {
    stopSpeechSynthesis();
    setIsSpeaking(false);
    updateMessage('');
    setAnnouncement('Mensaje limpiado.');
  };

  const handleSpeak = () => {
    setSpeechError(null);
    const result = speakMessageText(message, {
      onStart: () => {
        setIsSpeaking(true);
        setAnnouncement('Reproduciendo mensaje por voz.');
      },
      onEnd: () => {
        setIsSpeaking(false);
      },
      onError: (errMsg) => {
        setIsSpeaking(false);
        setSpeechError(errMsg);
        setAnnouncement(errMsg);
      },
    });

    if (!result.ok) {
      setIsSpeaking(false);
      setSpeechError(result.message);
      setAnnouncement(result.message);
      return;
    }

    setIsSpeaking(true);
    setActiveVoiceInfo(result.voice);
  };

  const handleStopSpeech = () => {
    stopSpeechSynthesis();
    setIsSpeaking(false);
    setAnnouncement('Reproducción de voz detenida.');
  };

  return (
    <Card
      as="section"
      aria-labelledby="message-composer-heading"
      className="space-y-4 shadow-[var(--signa-shadow-sm)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="message-composer-heading"
            className="text-lg font-bold text-[var(--signa-text-primary)]"
          >
            Constructor de mensajes
          </h2>
          <p className="text-xs sm:text-sm text-[var(--signa-text-muted)]">
            Confirma letras desde la cámara o edita el texto manualmente para leerlo por voz,
            copiarlo o mostrarlo en pantalla grande. No se guarda historial automático.
          </p>
        </div>
        <Badge variant="secondary">Texto y voz activos</Badge>
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor={textareaId}
          className="text-sm font-semibold text-[var(--signa-text-primary)]"
        >
          Mensaje en construcción
        </label>
        <textarea
          id={textareaId}
          rows={3}
          value={message}
          onChange={(event) => updateMessage(event.target.value)}
          placeholder="Confirma letras desde la cámara o escribe aquí tu mensaje para reproducirlo por voz, copiarlo o mostrarlo en pantalla grande."
          className="w-full rounded-xl border border-[var(--signa-border-strong)] bg-[var(--signa-surface)] p-3.5 text-base text-[var(--signa-text-primary)] placeholder:text-[var(--signa-text-muted)] transition-colors hover:border-[var(--signa-primary)]"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--signa-text-muted)]">
          <span>
            {countWords(message)} {countWords(message) === 1 ? 'palabra' : 'palabras'} ·{' '}
            {countCharacters(message)} caracteres
          </span>
          <span>Sin guardado automático · Permanece solo en memoria local</span>
        </div>
      </div>

      {copyFeedback === 'copied' && (
        <Alert variant="success" title="Mensaje copiado">
          El texto se copió al portapapeles correctamente.
        </Alert>
      )}

      {copyFeedback === 'error' && (
        <Alert variant="error" title="No se pudo acceder al portapapeles">
          Selecciona el texto y usa Ctrl+C (o Cmd+C) para copiarlo.
        </Alert>
      )}

      {speechError && (
        <Alert variant="warning" title="Aviso de síntesis de voz">
          {speechError}
        </Alert>
      )}

      {/* Controles de composición rápida */}
      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          variant="primary"
          disabled={!hasText || !speechSupported}
          onClick={handleSpeak}
          leftIcon={<Volume2 className="h-4 w-4" />}
          aria-describedby="tts-info-note"
        >
          Reproducir voz
        </Button>

        <Button
          variant="outline"
          disabled={!isSpeaking}
          onClick={handleStopSpeech}
          leftIcon={<Square className="h-4 w-4" />}
        >
          Detener reproducción
        </Button>

        <Button variant="outline" onClick={handleAddSpace} leftIcon={<Space className="h-4 w-4" />}>
          Agregar espacio
        </Button>

        <Button
          variant="outline"
          disabled={!hasAnyChar}
          onClick={handleBackspace}
          leftIcon={<Delete className="h-4 w-4" />}
        >
          Borrar último
        </Button>

        <Button
          variant="outline"
          disabled={!hasText}
          onClick={handleCopy}
          leftIcon={
            copyFeedback === 'copied' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />
          }
        >
          {copyFeedback === 'copied' ? 'Copiado' : 'Copiar mensaje'}
        </Button>

        <Button
          variant="outline"
          disabled={!hasText}
          onClick={() => setIsLargeViewOpen(true)}
          leftIcon={<Maximize2 className="h-4 w-4" />}
        >
          Pantalla grande
        </Button>

        <Button
          variant="ghost"
          disabled={!hasAnyChar}
          onClick={handleClear}
          leftIcon={<Trash2 className="h-4 w-4" />}
        >
          Limpiar
        </Button>
      </div>

      <p id="tts-info-note" className="text-xs text-[var(--signa-text-muted)]">
        {!speechSupported ? (
          'Este navegador no soporta la síntesis de voz (Web Speech API). Usa «Pantalla grande» como alternativa visual inmediata.'
        ) : activeVoiceInfo ? (
          activeVoiceInfo.localService ? (
            <>
              Voz seleccionada: <strong>{activeVoiceInfo.name}</strong> ({activeVoiceInfo.lang}, voz
              local del dispositivo). «Pantalla grande» sigue disponible como respaldo visual.
            </>
          ) : (
            <>
              Voz seleccionada: <strong>{activeVoiceInfo.name}</strong> ({activeVoiceInfo.lang}).
              Esta voz podría utilizar servicios remotos del navegador; priorizamos voces locales
              cuando están disponibles y «Pantalla grande» ofrece respaldo visual sin audio.
            </>
          )
        ) : (
          'Se priorizan voces en español instaladas en el dispositivo. Si tu navegador usa una voz en línea o no dispone de voces, «Pantalla grande» ofrece respaldo visual inmediato.'
        )}
      </p>

      <LiveRegion message={announcement} />

      <Modal
        isOpen={isLargeViewOpen}
        onClose={() => setIsLargeViewOpen(false)}
        title="Lectura visual en pantalla grande"
        description="Alternativa visual accesible para mostrar tu mensaje sin depender de audio."
        closeOnBackdropClick
        footer={
          <Button variant="primary" onClick={() => setIsLargeViewOpen(false)}>
            Cerrar vista
          </Button>
        }
      >
        <p className="break-words py-6 text-center text-2xl font-extrabold leading-snug text-[var(--signa-text-primary)] sm:text-4xl">
          {message}
        </p>
      </Modal>
    </Card>
  );
}
