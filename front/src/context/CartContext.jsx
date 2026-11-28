import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();
const LLAVE_CARRITO = 'pms_carrito';

export const CartProvider = ({ children }) => {
  const [carrito, setCarrito] = useState(() => {
    const guardado = localStorage.getItem(LLAVE_CARRITO);
    if (!guardado) return [];
    try {
      const lista = JSON.parse(guardado);
      return Array.isArray(lista) ? lista.filter((item) => item.idProducto) : [];
    } catch {
      return [];
    }
  });

  const [carritoAbierto, setCarritoAbierto] = useState(false);

  useEffect(() => {
    localStorage.setItem(LLAVE_CARRITO, JSON.stringify(carrito));
  }, [carrito]);

  const precioANumero = (precio) => Number(precio) || 0;

  const guardar = (producto, cantidad = 1, mensaje = '') => {
    setCarrito((prev) => {
      const existente = prev.find(
        (item) => item.idProducto === producto.idProducto && (item.mensaje || '') === mensaje
      );
      if (existente) {
        return prev.map((item) =>
          item.idProducto === producto.idProducto && (item.mensaje || '') === mensaje
            ? { ...item, cantidad: item.cantidad + cantidad }
            : item
        );
      }
      return [...prev, { ...producto, cantidad, mensaje }];
    });
  };

  const eliminarDelCarrito = (idProducto, mensaje = '') => {
    setCarrito((prev) =>
      prev.filter(
        (item) => !(item.idProducto === idProducto && (item.mensaje || '') === mensaje)
      )
    );
  };

  const cambiarCantidad = (idProducto, delta, mensaje = '') => {
    setCarrito((prev) =>
      prev
        .map((item) =>
          item.idProducto === idProducto && (item.mensaje || '') === mensaje
            ? { ...item, cantidad: item.cantidad + delta }
            : item
        )
        .filter((item) => item.cantidad > 0)
    );
  };

  const limpiarCarrito = () => {
    setCarrito([]);
  };

  const calcularTotal = () => {
    return carrito.reduce((total, item) => total + precioANumero(item.precio) * item.cantidad, 0);
  };

  const totalItems = carrito.reduce((total, item) => total + item.cantidad, 0);

  const abrirCarrito = () => setCarritoAbierto(true);
  const cerrarCarrito = () => setCarritoAbierto(false);

  return (
    <CartContext.Provider
      value={{
        carrito,
        carritoAbierto,
        abrirCarrito,
        cerrarCarrito,
        guardar,
        eliminarDelCarrito,
        cambiarCantidad,
        limpiarCarrito,
        calcularTotal,
        totalItems,
        precioANumero,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
