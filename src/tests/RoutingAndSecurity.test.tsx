import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { PROTECTED_ROUTES } from '@/config/routes';
import { renderAppAt } from './testUtils';

describe('Navegación pública, bloqueo de rutas protegidas y página 404', () => {
  it('permite navegar entre las rutas públicas principales', async () => {
    const user = userEvent.setup();
    renderAppAt('/');

    await user.click(screen.getByRole('link', { name: 'Biblioteca' }));
    expect(
      screen.getByRole('heading', { level: 1, name: /Biblioteca educativa de señas \(LSEC\)/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Aprender' }));
    expect(
      screen.getByRole('heading', { level: 1, name: /Modo de aprendizaje y práctica/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Privacidad' }));
    expect(
      screen.getByRole('heading', { level: 1, name: /Aviso de privacidad y protección de datos/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Acerca de' }));
    expect(
      screen.getByRole('heading', { level: 1, name: /Acerca de Signa AI/i }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Iniciar sesión' }));
    expect(screen.getByRole('heading', { level: 1, name: /Iniciar sesión/i })).toBeInTheDocument();
  });

  it.each(PROTECTED_ROUTES)(
    'bloquea estrictamente el acceso directo por URL a la ruta protegida $path',
    (route) => {
      renderAppAt(route.path);

      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(
        screen.getByText(new RegExp(`Acceso restringido: ${route.title}`, 'i')),
      ).toBeInTheDocument();
      expect(screen.getByText(/Ruta protegida bloqueada/i)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Ir a inicio de sesión/i })).toHaveAttribute(
        'href',
        '/login',
      );
    },
  );

  it('muestra la página 404 ante rutas inexistentes', () => {
    renderAppAt('/ruta-que-no-existe-123');

    expect(screen.getByText(/Error 404 – Página no encontrada/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Ir al inicio/i })).toHaveAttribute('href', '/');
  });
});
