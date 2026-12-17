import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderAppAt } from './testUtils';

describe('Página de inicio de Signa AI', () => {
  it('renderiza identidad visual, eslogan, ilustración conceptual, CTAs y alcance honesto', () => {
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
      screen.getByRole('img', {
        name: /Ilustración conceptual de una mano con 21 puntos de referencia/i,
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/el reconocimiento real con cámara y la voz aún no están activos/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/¿Cómo funcionará Signa AI\?/i)).toBeInTheDocument();
    expect(
      screen.getByText(/No traduce conversaciones continuas ni sustituye a intérpretes/i),
    ).toBeInTheDocument();
  });
});
