const BASE_URL = import.meta.env.VITE_API_URL || '/api';

export async function llamarApi(ruta, opciones = {}) {
  const token = localStorage.getItem('pms_token');
  const headers = {
    'Content-Type': 'application/json',
    ...opciones.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const respuesta = await fetch(`${BASE_URL}${ruta}`, {
    ...opciones,
    headers,
  });

  if (respuesta.status === 401 && token) {
    localStorage.removeItem('pms_token');
    localStorage.removeItem('pms_sesion');
    window.location.href = '/login';
    return null;
  }

  if (!respuesta.ok) {
    let mensaje = `Error ${respuesta.status}`;
    try {
      const cuerpo = await respuesta.json();
      if (cuerpo && cuerpo.mensaje) mensaje = cuerpo.mensaje;
    } catch {
      // respuesta sin cuerpo JSON
    }
    const error = new Error(mensaje);
    error.status = respuesta.status;
    throw error;
  }

  if (respuesta.status === 204) {
    return null;
  }

  return respuesta.json();
}

export const iniciarLogin = (correo, password) =>
  llamarApi('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ correo, password }),
  });

export const registrarCuenta = (datos) =>
  llamarApi('/auth/registro', {
    method: 'POST',
    body: JSON.stringify(datos),
  });

export const traerPerfil = () => llamarApi('/usuario/perfil');

export const listarProductos = () => llamarApi('/producto');

export const buscarProducto = (id) => llamarApi(`/producto/${id}`);

export const listarCategorias = () => llamarApi('/categoria');

export const crearOrden = (orden) =>
  llamarApi('/pedido', {
    method: 'POST',
    body: JSON.stringify(orden),
  });

export const crearDetalleOrden = (detalle) =>
  llamarApi('/detallePedido', {
    method: 'POST',
    body: JSON.stringify(detalle),
  });

export const listarMisOrdenes = () => llamarApi('/pedido/mis-pedidos');

export const listarDetallesOrden = (idPedido) =>
  llamarApi(`/detallePedido/pedido/${idPedido}`);
