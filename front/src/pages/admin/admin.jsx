import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { listarProductos, listarCategorias } from '../../services/api';
import {
  crearProducto,
  editarProducto,
  borrarProducto,
  listarUsuarios,
  crearUsuario,
  editarUsuario,
  borrarUsuario,
  listarTodasLasOrdenes,
  editarOrden,
  borrarOrden
} from '../../services/adminService';
import styles from './admin.module.css';

export default function Admin() {
  const { sesion } = useAuth();
  const navigate = useNavigate();

  const [usuarios, setUsuarios] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);

  const [formProdAbierto, setFormProdAbierto] = useState(false);
  const [prodForm, setProdForm] = useState({
    idProducto: null,
    codigo: '',
    titulo: '',
    idCategoria: '',
    precio: '',
    imagen: '',
    descripcion: '',
    permiteMensaje: true
  });

  const [formUserAbierto, setFormUserAbierto] = useState(false);
  const [userForm, setUserForm] = useState({
    idUsuario: null,
    nombre: '',
    apellido: '',
    correo: '',
    password: '',
    tipo: 'cliente',
    fechaNacimiento: '2000-01-01',
    comuna: '',
    calle: '',
    numero: ''
  });

  const [formPedidoAbierto, setFormPedidoAbierto] = useState(false);
  const [pedidoForm, setPedidoForm] = useState({
    idPedido: null,
    fechaEnvio: ''
  });

  const cargarDatos = async () => {
    try {
      const [u, ped, prod, cat] = await Promise.all([
        listarUsuarios(),
        listarTodasLasOrdenes(),
        listarProductos(),
        listarCategorias()
      ]);
      setUsuarios(u || []);
      setPedidos(ped || []);
      setProductos(prod || []);
      setCategorias(cat || []);
    } catch {
      if (window.M && window.M.toast) {
        window.M.toast({ html: 'No se pudieron cargar los datos de administración' });
      }
    }
  };

  useEffect(() => {
    if (!sesion || sesion.tipo !== 'admin') {
      navigate('/login');
      return;
    }
    cargarDatos();
  }, [sesion, navigate]);

  if (!sesion || sesion.tipo !== 'admin') return null;

  const totalRecaudado = pedidos.reduce((t, c) => t + (c.total || 0), 0);

  const handleNuevoProd = () => {
    setProdForm({
      idProducto: null,
      codigo: '',
      titulo: '',
      idCategoria: categorias[0]?.idCategoria || '',
      precio: '',
      imagen: '/img/pasteles/TC001.png',
      descripcion: '',
      permiteMensaje: true
    });
    setFormUserAbierto(false);
    setFormPedidoAbierto(false);
    setFormProdAbierto(true);
  };

  const handleEditarProd = (p) => {
    setProdForm({
      idProducto: p.idProducto,
      codigo: p.codigo,
      titulo: p.titulo,
      idCategoria: p.categoria?.idCategoria || '',
      precio: p.precio,
      imagen: p.imagen,
      descripcion: p.descripcion,
      permiteMensaje: !!p.permiteMensaje
    });
    setFormUserAbierto(false);
    setFormPedidoAbierto(false);
    setFormProdAbierto(true);
  };

  const handleGuardarProd = async (e) => {
    e.preventDefault();
    if (!prodForm.codigo || !prodForm.titulo || !prodForm.precio || !prodForm.idCategoria) return;

    const payload = {
      codigo: prodForm.codigo.trim(),
      titulo: prodForm.titulo.trim(),
      imagen: prodForm.imagen.trim() || '/img/pasteles/TC001.png',
      precio: Number(prodForm.precio),
      descripcion: prodForm.descripcion.trim(),
      permiteMensaje: prodForm.permiteMensaje,
      categoria: { idCategoria: Number(prodForm.idCategoria) }
    };

    try {
      if (prodForm.idProducto) {
        await editarProducto(prodForm.idProducto, payload);
      } else {
        await crearProducto(payload);
      }
      setFormProdAbierto(false);
      await cargarDatos();
    } catch {
      if (window.M && window.M.toast) window.M.toast({ html: 'No se pudo guardar el producto' });
    }
  };

  const handleEliminarProd = async (p) => {
    if (!window.confirm(`¿Eliminar el producto "${p.titulo}"?`)) return;
    try {
      await borrarProducto(p.idProducto);
      await cargarDatos();
    } catch {
      if (window.M && window.M.toast) window.M.toast({ html: 'No se puede eliminar (puede estar en un pedido)' });
    }
  };

  const handleNuevoUser = () => {
    setUserForm({
      idUsuario: null,
      nombre: '',
      apellido: '',
      correo: '',
      password: '',
      tipo: 'cliente',
      fechaNacimiento: '2000-01-01',
      comuna: '',
      calle: '',
      numero: ''
    });
    setFormProdAbierto(false);
    setFormPedidoAbierto(false);
    setFormUserAbierto(true);
  };

  const handleEditarUser = (u) => {
    setUserForm({
      idUsuario: u.idUsuario,
      nombre: u.nombre,
      apellido: u.apellido,
      correo: u.correo,
      password: '',
      tipo: u.tipo,
      fechaNacimiento: u.fechaNacimiento || '2000-01-01',
      comuna: u.comuna || '',
      calle: u.calle || '',
      numero: u.numero || ''
    });
    setFormProdAbierto(false);
    setFormPedidoAbierto(false);
    setFormUserAbierto(true);
  };

  const handleGuardarUser = async (e) => {
    e.preventDefault();
    if (!userForm.nombre || !userForm.correo) return;
    if (!userForm.idUsuario && !userForm.password) return;

    const payload = {
      nombre: userForm.nombre.trim(),
      apellido: userForm.apellido.trim(),
      correo: userForm.correo.trim().toLowerCase(),
      password: userForm.password,
      tipo: userForm.tipo,
      fechaNacimiento: userForm.fechaNacimiento,
      comuna: userForm.comuna,
      calle: userForm.calle,
      numero: userForm.numero
    };

    try {
      if (userForm.idUsuario) {
        await editarUsuario(userForm.idUsuario, payload);
      } else {
        await crearUsuario(payload);
      }
      setFormUserAbierto(false);
      await cargarDatos();
    } catch {
      if (window.M && window.M.toast) window.M.toast({ html: 'No se pudo guardar el usuario' });
    }
  };

  const handleEliminarUser = async (u) => {
    if (u.idUsuario === sesion.idUsuario) {
      if (window.M && window.M.toast) window.M.toast({ html: 'No puedes eliminar tu propia cuenta' });
      return;
    }
    if (!window.confirm(`¿Eliminar al usuario "${u.nombre} ${u.apellido}"?`)) return;
    try {
      await borrarUsuario(u.idUsuario);
      await cargarDatos();
    } catch {
      if (window.M && window.M.toast) window.M.toast({ html: 'No se puede eliminar (puede tener pedidos asociados)' });
    }
  };

  const handleEditarPedido = (ped) => {
    setPedidoForm({
      idPedido: ped.idPedido,
      fechaEnvio: ped.fechaEnvio || ''
    });
    setFormProdAbierto(false);
    setFormUserAbierto(false);
    setFormPedidoAbierto(true);
  };

  const handleGuardarPedido = async (e) => {
    e.preventDefault();
    try {
      await editarOrden(pedidoForm.idPedido, { fechaEnvio: pedidoForm.fechaEnvio });
      setFormPedidoAbierto(false);
      await cargarDatos();
    } catch {
      if (window.M && window.M.toast) window.M.toast({ html: 'No se pudo actualizar el pedido' });
    }
  };

  const handleEliminarPedido = async (ped) => {
    if (!window.confirm(`¿Eliminar el pedido #${ped.idPedido}?`)) return;
    try {
      await borrarOrden(ped.idPedido);
      await cargarDatos();
    } catch {
      if (window.M && window.M.toast) window.M.toast({ html: 'No se pudo eliminar el pedido' });
    }
  };

  return (
    <main>
      <div className={styles.adminContenedor}>
        <h3 className={styles.authTitulo}>Panel de administración</h3>
        <p className={styles.authSubtitulo}>Hola, {sesion.nombre}.</p>

        <div className={styles.adminGridResumen}>
          <div className={styles.adminCardResumen}>
            <p className={styles.adminNumero}>{usuarios.length}</p>
            <p>Usuarios registrados</p>
          </div>
          <div className={styles.adminCardResumen}>
            <p className={styles.adminNumero}>{pedidos.length}</p>
            <p>Pedidos realizados</p>
          </div>
          <div className={styles.adminCardResumen}>
            <p className={styles.adminNumero}>$ {totalRecaudado.toLocaleString('es-CL')}</p>
            <p>Total recaudado</p>
          </div>
        </div>

        <div className={styles.adminSeccion}>
          <h5 className={styles.perfilCardTitulo}>
            <span>Pedidos</span>
          </h5>
          <table className={`striped ${styles.adminTabla}`}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Cliente</th>
                <th>Fecha</th>
                <th>Fecha entrega</th>
                <th>Descuento</th>
                <th>Total</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {pedidos.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center' }}>Sin pedidos aún</td>
                </tr>
              ) : (
                pedidos.map((c) => (
                  <tr key={c.idPedido}>
                    <td>#{c.idPedido}</td>
                    <td>{c.usuario ? `${c.usuario.nombre} ${c.usuario.apellido}` : '-'}</td>
                    <td>{c.fecha}</td>
                    <td>{c.fechaEnvio || '-'}</td>
                    <td>{c.descuento > 0 ? `${c.descuento}%` : '-'}</td>
                    <td>$ {(c.total || 0).toLocaleString('es-CL')}</td>
                    <td>
                      <span className={styles.btnEditar} onClick={() => handleEditarPedido(c)}>
                        [Editar]
                      </span>{' '}
                      <span className={styles.btnEditar} onClick={() => handleEliminarPedido(c)}>
                        [Eliminar]
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className={styles.adminSeccion}>
          <div className={styles.perfilCardTitulo}>
            <span>Usuarios</span>
            <button className={styles.btnNuevo} onClick={handleNuevoUser}>
              + Nuevo
            </button>
          </div>
          <table className={`striped ${styles.adminTabla}`}>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Correo</th>
                <th>Tipo</th>
                <th>Registro</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.idUsuario}>
                  <td>{u.nombre} {u.apellido}</td>
                  <td>{u.correo}</td>
                  <td>{u.tipo}</td>
                  <td>{u.fechaRegistro || '-'}</td>
                  <td>
                    <span className={styles.btnEditar} onClick={() => handleEditarUser(u)}>
                      [Editar]
                    </span>{' '}
                    <span className={styles.btnEditar} onClick={() => handleEliminarUser(u)}>
                      [Eliminar]
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={styles.adminSeccion}>
          <div className={styles.perfilCardTitulo}>
            <span>Productos</span>
            <button className={styles.btnNuevo} onClick={handleNuevoProd}>
              + Nuevo
            </button>
          </div>
          <table className={`striped ${styles.adminTabla}`}>
            <thead>
              <tr>
                <th>Código</th>
                <th>Título</th>
                <th>Categoría</th>
                <th>Precio</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.idProducto}>
                  <td>{p.codigo}</td>
                  <td>{p.titulo}</td>
                  <td>{p.categoria?.nombreCategoria || '-'}</td>
                  <td>$ {Number(p.precio).toLocaleString('es-CL')}</td>
                  <td>
                    <span className={styles.btnEditar} onClick={() => handleEditarProd(p)}>
                      [Editar]
                    </span>{' '}
                    <span className={styles.btnEditar} onClick={() => handleEliminarProd(p)}>
                      [Eliminar]
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {formUserAbierto && (
          <div className={`${styles.adminSeccion} ${styles.formularioBox}`}>
            <h5>{userForm.idUsuario ? 'Editar Usuario' : 'Nuevo Usuario'}</h5>
            <form onSubmit={handleGuardarUser}>
              <input
                type="text"
                placeholder="Nombre"
                value={userForm.nombre}
                onChange={(e) => setUserForm({ ...userForm, nombre: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Apellido"
                value={userForm.apellido}
                onChange={(e) => setUserForm({ ...userForm, apellido: e.target.value })}
                required
              />
              <input
                type="email"
                placeholder="Correo"
                value={userForm.correo}
                onChange={(e) => setUserForm({ ...userForm, correo: e.target.value })}
                required
              />
              <input
                type="password"
                placeholder={userForm.idUsuario ? 'Nueva contraseña (opcional)' : 'Contraseña'}
                value={userForm.password}
                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                required={!userForm.idUsuario}
              />
              <input
                type="date"
                value={userForm.fechaNacimiento}
                onChange={(e) => setUserForm({ ...userForm, fechaNacimiento: e.target.value })}
                required
              />
              <select
                className="browser-default"
                value={userForm.tipo}
                onChange={(e) => setUserForm({ ...userForm, tipo: e.target.value })}
              >
                <option value="cliente">cliente</option>
                <option value="admin">admin</option>
              </select>
              <div style={{ marginTop: '10px' }}>
                <button type="submit" className={styles.btnGuardar}>Guardar</button>
                <button type="button" className={styles.btnCancelar} onClick={() => setFormUserAbierto(false)}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {formProdAbierto && (
          <div className={`${styles.adminSeccion} ${styles.formularioBox}`}>
            <h5>{prodForm.idProducto ? 'Editar Producto' : 'Nuevo Producto'}</h5>
            <form onSubmit={handleGuardarProd}>
              <input
                type="text"
                placeholder="Código (ej. TC003)"
                value={prodForm.codigo}
                onChange={(e) => setProdForm({ ...prodForm, codigo: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Título"
                value={prodForm.titulo}
                onChange={(e) => setProdForm({ ...prodForm, titulo: e.target.value })}
                required
              />
              <select
                className="browser-default"
                value={prodForm.idCategoria}
                onChange={(e) => setProdForm({ ...prodForm, idCategoria: e.target.value })}
                required
              >
                <option value="" disabled>Selecciona una categoría</option>
                {categorias.map((c) => (
                  <option key={c.idCategoria} value={c.idCategoria}>
                    {c.nombreCategoria}
                  </option>
                ))}
              </select>
              <input
                type="number"
                placeholder="Precio (ej. 45000)"
                value={prodForm.precio}
                onChange={(e) => setProdForm({ ...prodForm, precio: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Ruta Imagen (ej. /img/pasteles/TC001.png)"
                value={prodForm.imagen}
                onChange={(e) => setProdForm({ ...prodForm, imagen: e.target.value })}
              />
              <textarea
                placeholder="Descripción"
                rows="3"
                value={prodForm.descripcion}
                onChange={(e) => setProdForm({ ...prodForm, descripcion: e.target.value })}
                required
              />
              <div style={{ marginTop: '10px' }}>
                <button type="submit" className={styles.btnGuardar}>Guardar</button>
                <button type="button" className={styles.btnCancelar} onClick={() => setFormProdAbierto(false)}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}

        {formPedidoAbierto && (
          <div className={`${styles.adminSeccion} ${styles.formularioBox}`}>
            <h5>Editar Pedido #{pedidoForm.idPedido}</h5>
            <form onSubmit={handleGuardarPedido}>
              <input
                type="date"
                placeholder="Fecha Entrega"
                value={pedidoForm.fechaEnvio}
                onChange={(e) => setPedidoForm({ ...pedidoForm, fechaEnvio: e.target.value })}
                required
              />
              <div style={{ marginTop: '10px' }}>
                <button type="submit" className={styles.btnGuardar}>Guardar</button>
                <button type="button" className={styles.btnCancelar} onClick={() => setFormPedidoAbierto(false)}>
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
