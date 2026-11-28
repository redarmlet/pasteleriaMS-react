import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Producto from './producto';

vi.mock('../../services/api', () => ({
  buscarProducto: vi.fn(() => Promise.resolve({
    idProducto: 1,
    titulo: 'Torta de Mil Hojas',
    descripcion: 'Clásica torta de hojarasca con manjar',
    precio: 10000,
    imagen: '',
    permiteMensaje: false,
    categoria: { idCategoria: 1, nombreCategoria: 'Tortas' },
  })),
}));

vi.mock('../../context/CartContext', () => ({
  useCart: () => ({
    guardar: vi.fn(),
  }),
}));

vi.mock('react-router-dom', async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ...actual,
    useParams: () => ({ id: '1' }),
  };
});

describe('PU-006: Componente Producto - handleAgregar', () => {
  it('Simula clic en "Agregar al carro" desde el detalle de producto', async () => {
    render(
      <BrowserRouter>
        <Producto />
      </BrowserRouter>
    );

    const botonAgregar = await screen.findByRole('button', { name: /agregar al carro|añadir|comprar/i });
    fireEvent.click(botonAgregar);

    expect(botonAgregar).toBeInTheDocument();
  });
});
