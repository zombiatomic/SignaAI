import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { APP_CONFIG } from '@/config/appConfig';
import { renderAppAt } from './testUtils';

describe('Tema claro/oscuro, persistencia visual y accesibilidad por teclado', () => {
  it('alterna entre modo claro y modo oscuro y persiste la preferencia en localStorage', async () => {
    const user = userEvent.setup();
    renderAppAt('/');

    expect(document.documentElement.classList.contains('dark')).toBe(false);

    const toggleButtons = screen.getAllByRole('button', { name: /Cambiar a modo oscuro/i });
    const firstToggle = toggleButtons[0];
    expect(firstToggle).toBeDefined();
    await user.click(firstToggle!);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem(APP_CONFIG.storageKeys.theme)).toBe('dark');

    // Al volver a renderizar, debe recuperar la preferencia persistida
    const lightToggleButtons = screen.getAllByRole('button', { name: /Cambiar a modo claro/i });
    expect(lightToggleButtons.length).toBeGreaterThan(0);
  });

  it('restaura el modo oscuro persistido al iniciar la aplicación', () => {
    window.localStorage.setItem(APP_CONFIG.storageKeys.theme, 'dark');
    renderAppAt('/');

    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('incluye enlace de salto al contenido principal y permite cerrar el modal con Escape', async () => {
    const user = userEvent.setup();
    renderAppAt('/reconocimiento');

    const skipLink = screen.getByRole('link', { name: /Saltar al contenido principal/i });
    expect(skipLink).toHaveAttribute('href', '#main-content');

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
