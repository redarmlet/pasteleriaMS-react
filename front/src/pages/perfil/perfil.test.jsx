import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import { traerPerfil } from '../../services/api';
import Perfil from './perfil';

vi.mock('../../services/api', () => ({
  iniciarLogin: vi.fn(),
  traerPerfil: vi.fn(),
  listarMisOrdenes: vi.fn(() => Promise.resolve([])),
  listarDetallesOrden: vi.fn(() => Promise.resolve([])),
}));

const crearFechaNacimiento = (edad) => {
  const fecha = new Date();
  fecha.setFullYear(fecha.getFullYear() - edad);

  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');

  return `${anio}-${mes}-${dia}`;
};

const renderPerfilConEdad = (edad) => {
  const usuario = {
    idUsuario: 1,
    nombre: 'Usuario',
    apellido: 'Prueba',
    correo: 'usuario@ejemplo.cl',
    fechaNacimiento: crearFechaNacimiento(edad),
    tipo: 'cliente',
    comuna: 'Providencia',
    calle: 'Av. Providencia',
    numero: '123',
  };

  traerPerfil.mockResolvedValue(usuario);
  localStorage.setItem('pms_token', 'token-test');
  localStorage.setItem('pms_sesion', JSON.stringify(usuario));

  return render(
    <MemoryRouter>
      <AuthProvider>
        <Perfil />
      </AuthProvider>
    </MemoryRouter>,
  );
};

describe('Beneficios especiales del perfil', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('muestra el beneficio para un usuario mayor de 50 años', async () => {
    renderPerfilConEdad(55);

    expect(
      await screen.findByText(/50% de descuento en todos los productos/i),
    ).toBeInTheDocument();
    expect(screen.getByText('+50 años')).toBeInTheDocument();
  });

  it('no muestra el beneficio para un usuario de 50 años o menos', async () => {
    renderPerfilConEdad(30);

    await screen.findByText(/Usuario Prueba/i);
    expect(
      screen.queryByText(/50% de descuento en todos los productos/i),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('+50 años')).not.toBeInTheDocument();
  });
});
