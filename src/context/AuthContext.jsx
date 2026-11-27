import React, { createContext, useContext, useState, useEffect } from 'react';
import { iniciarLogin, traerPerfil } from '../services/api';

const AuthContext = createContext();

const LLAVE_TOKEN = 'pms_token';
const LLAVE_SESION = 'pms_sesion';

export const AuthProvider = ({ children }) => {
  const [sesion, setSesion] = useState(() => {
    const token = localStorage.getItem(LLAVE_TOKEN);
    const datos = localStorage.getItem(LLAVE_SESION);
    if (!token || !datos) return null;
    try {
      return JSON.parse(datos);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    const token = localStorage.getItem(LLAVE_TOKEN);
    if (!token) return;

    traerPerfil()
      .then((usuario) => {
        if (usuario) {
          setSesion(usuario);
          localStorage.setItem(LLAVE_SESION, JSON.stringify(usuario));
        }
      })
      .catch(() => {
        localStorage.removeItem(LLAVE_TOKEN);
        localStorage.removeItem(LLAVE_SESION);
        setSesion(null);
      });
  }, []);

  const iniciarSesion = async (correo, password) => {
    const respuesta = await iniciarLogin(correo, password);
    localStorage.setItem(LLAVE_TOKEN, respuesta.token);
    const usuario = await traerPerfil();
    setSesion(usuario);
    localStorage.setItem(LLAVE_SESION, JSON.stringify(usuario));
    return usuario;
  };

  const cerrarSesion = () => {
    setSesion(null);
    localStorage.removeItem(LLAVE_TOKEN);
    localStorage.removeItem(LLAVE_SESION);
  };

  const calcularEdad = (fechaNacimiento) => {
    if (!fechaNacimiento) return 0;
    const [anio, mes, dia] = String(fechaNacimiento).split('-').map(Number);
    const hoy = new Date();
    let edad = hoy.getFullYear() - anio;
    const difMes = hoy.getMonth() + 1 - mes;
    if (difMes < 0 || (difMes === 0 && hoy.getDate() < dia)) edad--;
    return edad;
  };

  const esMayorDe50 = (usuario) => {
    if (!usuario || !usuario.fechaNacimiento) return false;
    return calcularEdad(usuario.fechaNacimiento) >= 50;
  };

  const tieneCodigo = (usuario) => {
    return !!(usuario && (usuario.codigoReferencia || '').toUpperCase() === 'FELICES50');
  };

  const esDuoc = (usuario) => {
    return !!(usuario && usuario.correo && usuario.correo.toLowerCase().endsWith('@duocuc.cl'));
  };

  const esCumpleaniosHoy = (usuario) => {
    if (!usuario || !usuario.fechaNacimiento) return false;
    const [, mes, dia] = String(usuario.fechaNacimiento).split('-').map(Number);
    const hoy = new Date();
    return hoy.getMonth() + 1 === mes && hoy.getDate() === dia;
  };

  const obtenerDescuento = (usuario) => {
    if (!usuario) return { porcentaje: 0, descripcion: '' };
    if (esMayorDe50(usuario)) {
      return { porcentaje: 50, descripcion: 'Descuento 50% (mayor de 50 años)' };
    }
    if (tieneCodigo(usuario)) {
      return { porcentaje: 10, descripcion: 'Descuento 10% (código FELICES50)' };
    }
    return { porcentaje: 0, descripcion: '' };
  };

  const tieneTortaGratis = (usuario) => {
    return esDuoc(usuario) && esCumpleaniosHoy(usuario);
  };

  return (
    <AuthContext.Provider
      value={{
        sesion,
        iniciarSesion,
        cerrarSesion,
        calcularEdad,
        esMayorDe50,
        tieneCodigo,
        esDuoc,
        esCumpleaniosHoy,
        obtenerDescuento,
        tieneTortaGratis,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
