import { llamarApi } from './api';

export const crearProducto = (datos) =>
  llamarApi('/producto', {
    method: 'POST',
    body: JSON.stringify(datos),
  });

export const editarProducto = (id, datos) =>
  llamarApi(`/producto/${id}`, {
    method: 'PUT',
    body: JSON.stringify(datos),
  });

export const borrarProducto = (id) =>
  llamarApi(`/producto/${id}`, {
    method: 'DELETE',
  });

export const listarUsuarios = () => llamarApi('/usuario');

export const crearUsuario = (datos) =>
  llamarApi('/usuario', {
    method: 'POST',
    body: JSON.stringify(datos),
  });

export const editarUsuario = (id, datos) =>
  llamarApi(`/usuario/${id}`, {
    method: 'PUT',
    body: JSON.stringify(datos),
  });

export const borrarUsuario = (id) =>
  llamarApi(`/usuario/${id}`, {
    method: 'DELETE',
  });

export const listarTodasLasOrdenes = () => llamarApi('/pedido');

export const editarOrden = (id, datos) =>
  llamarApi(`/pedido/${id}`, {
    method: 'PUT',
    body: JSON.stringify(datos),
  });

export const borrarOrden = (id) =>
  llamarApi(`/pedido/${id}`, {
    method: 'DELETE',
  });
