import { useId, useState } from 'react';
import { Check, Copy, Maximize2, Trash2, Volume2 } from 'lucide-react';
import { LiveRegion } from '@/components/accessibility/LiveRegion';
import { Alert, Badge, Button, Card, Modal } from '@/components/ui';
import { copyTextToClipboard } from '@/services/clipboard';
import { countCharacters, countWords } from '@/utils/text';

export interface MessageComposerProps {
  initialText?: string;
}

/**
 * Constructor manual de mensajes con edición, copia local, limpieza y vista en pantalla grande.
 * La síntesis de voz (TTS) se indica honestamente como próxima función.
 */
export function MessageComposer({ initialText = '' }: MessageComposerProps) {
  const [message, setMessage] = useState(initialText);
  const [copyFeedback, setCopyFeedback] = useState<'idle' | 'copied' | 'error'>('idle');
  const [announcement, setAnnouncement] = useState('');
  const [isLargeViewOpen, setIsLargeViewOpen] = useState(false);

  const textareaId = useId();
  const hasText = message.trim().length > 0;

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
    setMessage('');
    setCopyFeedback('idle');
    setAnnouncement('Mensaje limpiado.');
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
            Redacta, copia o muestra tu mensaje en pantalla grande. No se guarda historial
            automático.
          </p>
        </div>
        <Badge variant="secondary">Edición local activa</Badge>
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
          onChange={(event) => {
            setMessage(event.target.value);
            if (copyFeedback !== 'idle') setCopyFeedback('idle');
          }}
          placeholder="Escribe aquí tu mensaje para copiarlo o mostrarlo en pantalla grande. Próximamente podrás añadir señas confirmadas desde la cámara."
          className="w-full rounded-xl border border-[var(--signa-border-strong)] bg-[var(--signa-surface)] p-3.5 text-base text-[var(--signa-text-primary)] placeholder:text-[var(--signa-text-muted)] transition-colors hover:border-[var(--signa-primary)]"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--signa-text-muted)]">
          <span>
            {countWords(message)} {countWords(message) === 1 ? 'palabra' : 'palabras'} ·{' '}
            {countCharacters(message)} caracteres
          </span>
          <span>Permanece solo en tu dispositivo</span>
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

      <div className="flex flex-wrap items-center gap-2.5">
        <Button
          variant="secondary"
          disabled
          leftIcon={<Volume2 className="h-4 w-4" />}
          aria-describedby="tts-pending-note"
        >
          Reproducir voz (Próximamente)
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
          disabled={!hasText}
          onClick={handleClear}
          leftIcon={<Trash2 className="h-4 w-4" />}
        >
          Limpiar
        </Button>
      </div>

      <p id="tts-pending-note" className="text-xs text-[var(--signa-text-muted)]">
        La lectura en voz alta estará disponible próximamente. La opción &ldquo;Pantalla
        grande&rdquo; ofrece una alternativa visual inmediata sin depender del audio.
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
        <p className="break-words py-6 text-center text-2xl sm:text-4xl font-extrabold leading-snug text-[var(--signa-text-primary)]">
          {message}
        </p>
      </Modal>
    </Card>
  );
}
