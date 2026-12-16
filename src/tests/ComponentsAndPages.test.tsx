import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  Alert,
  EmptyState,
  ErrorState,
  Input,
  ProgressBar,
  Select,
  Spinner,
} from '@/components/ui';
import { renderAppAt } from './testUtils';

describe('Componentes UI reutilizables, menú móvil y páginas secundarias', () => {
  it('renderiza Input con error accesible, Select, Alert, Spinner, ProgressBar, EmptyState y ErrorState', () => {
    render(
      <div>
        <Input label="Correo" error="Campo obligatorio" helperText="Usa tu correo" required />
        <Select label="Categoría" options={[{ value: 'a', label: 'Vocales' }]} defaultValue="a" />
        <Alert variant="warning" title="Advertencia">
          Mensaje de prueba
        </Alert>
        <Spinner label="Procesando" />
        <ProgressBar label="Confianza" value={null} valueText="Sin inferencia" />
        <EmptyState title="Vacío" description="Sin elementos" />
        <ErrorState title="Error" description="Detalle del error" />
      </div>,
    );

    expect(screen.getByLabelText(/Correo/i)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Campo obligatorio')).toBeInTheDocument();
    expect(screen.getByLabelText(/Categoría/i)).toHaveValue('a');
    expect(screen.getByText('Advertencia')).toBeInTheDocument();
    expect(screen.getByRole('status', { name: 'Procesando' })).toBeInTheDocument();
    expect(screen.getByRole('progressbar', { name: 'Confianza' })).toHaveAttribute(
      'aria-valuetext',
      'Sin inferencia',
    );
    expect(screen.getByText('Vacío')).toBeInTheDocument();
    expect(screen.getByText('Error')).toBeInTheDocument();
  });

  it('abre y cierra el menú de navegación móvil de manera accesible', async () => {
    const user = userEvent.setup();
    renderAppAt('/');

    const menuButton = screen.getByRole('button', { name: /Abrir menú de navegación/i });
    expect(menuButton).toHaveAttribute('aria-expanded', 'false');

    await user.click(menuButton);
    expect(screen.getByRole('button', { name: /Cerrar menú de navegación/i })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByRole('navigation', { name: 'Navegación móvil' })).toBeInTheDocument();
  });

  it('muestra la biblioteca sin imágenes falsas de LSEC ni ASL y con estado pendiente de validación ESP01', async () => {
    const user = userEvent.setup();
    renderAppAt('/biblioteca');

    expect(
      screen.getByText(/Biblioteca educativa pendiente de validación lingüística/i),
    ).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();

    const searchInput = screen.getByLabelText(/Buscar seña en español/i);
    await user.type(searchInput, 'Hola');
    expect(screen.getByText(/No existen fichas publicadas para "Hola"/i)).toBeInTheDocument();
  });

  it('muestra los formularios de login y registro deshabilitados sin simular autenticación', () => {
    renderAppAt('/login');
    expect(
      screen.getByRole('button', { name: /Iniciar sesión \(Pendiente Entrega 1\.3\)/i }),
    ).toBeDisabled();

    renderAppAt('/registro');
    expect(
      screen.getByRole('button', { name: /Crear cuenta de aprendiz \(Pendiente Entrega 1\.3\)/i }),
    ).toBeDisabled();
  });

  it('muestra el estado de la Compuerta 3.1 y la arquitectura de 7 subsistemas en Acerca de', () => {
    renderAppAt('/acerca-de');

    expect(screen.getByText(/Arquitectura modular de siete subsistemas/i)).toBeInTheDocument();
    expect(screen.getByText(/Estado de la Compuerta Temprana 3\.1/i)).toBeInTheDocument();
    expect(screen.getByText(/G31-05/i)).toBeInTheDocument();
  });

  it('abre el modal de lectura visual en pantalla grande en el constructor de mensajes', async () => {
    const user = userEvent.setup();
    renderAppAt('/reconocimiento');

    await user.click(screen.getByRole('button', { name: /Entiendo y continuar/i }));
    const textarea = screen.getByLabelText(/Mensaje en construcción/i);
    await user.type(textarea, 'Buenos días');

    await user.click(screen.getByRole('button', { name: /Pantalla grande/i }));
    expect(
      screen.getByRole('dialog', { name: /Lectura visual en pantalla grande/i }),
    ).toBeInTheDocument();
  });
});
