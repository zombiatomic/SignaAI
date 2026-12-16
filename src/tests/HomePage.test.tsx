import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderAppAt } from './testUtils';

describe('Página de inicio de Signa AI', () => {
  it('renderiza identidad visual, eslogan, CTA principal y alcance académico honesto', () => {
    renderAppAt('/');

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /Conectando personas, eliminando barreras\./i,
      }),
    ).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /Acceder al reconocimiento/i })).toHaveAttribute(
      'href',
      '/reconocimiento',
    );
    expect(screen.getByRole('link', { name: /Explorar biblioteca/i })).toHaveAttribute(
      'href',
      '/biblioteca',
    );
    expect(
      screen.getByText(
        /El reconocimiento real de señas, la cámara y la síntesis de voz aún no están activos/i,
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/¿Cómo funcionará Signa AI\?/i)).toBeInTheDocument();
    expect(
      screen.getByText(/No pretende traducir conversaciones continuas ni sustituir/i),
    ).toBeInTheDocument();
  });
});
