import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderAppAt } from './testUtils';

describe('Página de reconocimiento, modal de privacidad y ausencia de cámara/predicciones falsas', () => {
  it('muestra el modal de privacidad al ingresar y nunca solicita acceso a la cámara (getUserMedia)', async () => {
    const getUserMediaSpy = vi.fn();
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: { getUserMedia: getUserMediaSpy },
    });

    const user = userEvent.setup();
    renderAppAt('/reconocimiento');

    const dialog = screen.getByRole('dialog', {
      name: /Aviso de privacidad preliminar – Signa AI/i,
    });
    expect(dialog).toBeInTheDocument();
    expect(
      screen.getByText(/Borrador pendiente de validación jurídica \(LOPDP – Ecuador\)/i),
    ).toBeInTheDocument();

    // Aceptar el aviso no debe activar la cámara
    await user.click(screen.getByRole('button', { name: /Entiendo y continuar/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(getUserMediaSpy).not.toHaveBeenCalled();

    // Verifica estado inicial honesto sin predicciones ficticias ni cámara activa automáticamente
    expect(screen.getByRole('heading', { level: 2, name: /Cámara inactiva/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Activar cámara$/i })).toBeEnabled();
    expect(
      screen.getByText(
        /Procesamiento de video local\. Signa AI no graba ni envía las imágenes de tu cámara\./i,
      ),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/El modelo de reconocimiento de señas todavía no está integrado\./i),
    ).toBeInTheDocument();
    expect(screen.getByText(/Reconocimiento de señas pendiente/i)).toBeInTheDocument();
    expect(screen.getByTestId('feature-extraction-status')).toHaveTextContent(
      /Cámara desactivada/i,
    );
    expect(screen.getByTestId('feature-vector-dimension')).toHaveTextContent('132 float32');
    expect(screen.getByText(/No disponible aún/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Confirmar y agregar al mensaje/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Reproducir voz \(Próximamente\)/i })).toBeDisabled();
  });

  it('permite cerrar el modal con Escape sin registrar aceptación ni exponer el reconocimiento', async () => {
    const user = userEvent.setup();
    renderAppAt('/reconocimiento');

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText(/Aviso de privacidad pendiente de confirmación/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { level: 2, name: /Cámara inactiva/i }),
    ).not.toBeInTheDocument();
    expect(window.sessionStorage.getItem('signa-ai-privacy-notice-draft')).toBeNull();
  });

  it('permite rechazar el aviso de privacidad y ofrece retorno limpio sin activar cámara', async () => {
    const user = userEvent.setup();
    renderAppAt('/reconocimiento');

    await user.click(screen.getByRole('button', { name: /Rechazar y volver/i }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByText(/Área de reconocimiento en pausa/i)).toBeInTheDocument();
  });

  it('permite edición manual, copia local y limpieza en el constructor de mensajes', async () => {
    const user = userEvent.setup();
    const writeTextSpy = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    renderAppAt('/reconocimiento');

    await user.click(screen.getByRole('button', { name: /Entiendo y continuar/i }));

    const textarea = screen.getByLabelText(/Mensaje en construcción/i);
    await user.type(textarea, 'Hola comunidad LSEC');
    expect(textarea).toHaveValue('Hola comunidad LSEC');

    await user.click(screen.getByRole('button', { name: /Copiar mensaje/i }));
    expect(writeTextSpy).toHaveBeenCalledWith('Hola comunidad LSEC');
    expect(
      screen.getByText(/El texto se copió al portapapeles correctamente\./i),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Limpiar/i }));
    expect(textarea).toHaveValue('');
  });
});
