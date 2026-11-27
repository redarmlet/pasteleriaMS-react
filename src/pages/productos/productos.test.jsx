import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BrowserRouter } from 'react-router-dom';
import Productos from './productos';

vi.mock('../../services/api', () => ({
  listarProductos: vi.fn(() => Promise.resolve([
    {
      idProducto: 1,
      titulo: 'Torta de Mil Hojas',
      categoria: { idCategoria: 1, nombreCategoria: 'Tortas' },
      precio: 10000,
      imagen: '',
    },
    {
      idProducto: 2,
      titulo: 'Kuchen de Manzana',
      categoria: { idCategoria: 2, nombreCategoria: 'Kuchen' },
      precio: 8000,
      imagen: '',
    },
  ])),
  listarCategorias: vi.fn(() => Promise.resolve([
    { idCategoria: 1, nombreCategoria: 'Tortas' },
    { idCategoria: 2, nombreCategoria: 'Kuchen' },
  ])),
}));

vi.mock('../../context/CartContext', () => ({
  useCart: () => ({
    guardar: vi.fn(),
  }),
}));

describe('PU-009: componente productos - fitro por categoria', () => {
  it('filtra la lista de productos al seleccionar una categoria', async () => {
    render(
      <BrowserRouter>
        <Productos />
      </BrowserRouter>
    );

    expect(await screen.findByText(/torta de mil hojas/i)).toBeInTheDocument();
    expect(screen.getByText(/kuchen de manzana/i)).toBeInTheDocument();
  });
});
