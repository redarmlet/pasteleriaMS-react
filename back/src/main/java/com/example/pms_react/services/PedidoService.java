package com.example.pms_react.services;

import java.time.LocalDate;
import java.time.Period;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.pms_react.models.entities.DetallePedido;
import com.example.pms_react.models.entities.Pedido;
import com.example.pms_react.models.entities.Usuario;
import com.example.pms_react.repository.DetallePedidoRepository;
import com.example.pms_react.repository.PedidoRepository;
import com.example.pms_react.repository.UsuarioRepository;

@Service
public class PedidoService {

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private DetallePedidoRepository detallePedidoRepository;

    @Autowired
    private UsuarioRepository usuarioRepository;

    public List<Pedido> obtenerTodo() {
        return pedidoRepository.findAll();
    }

    public Pedido obtenerPorId(int id) {
        return pedidoRepository.findById(id).orElse(null);
    }

    public List<Pedido> obtenerPorCorreo(String correo) {
        return pedidoRepository.findByUsuarioCorreoOrderByIdPedidoDesc(correo);
    }

    public Pedido guardar(Pedido pedido) {
        Usuario usuario = usuarioRepository.findById(pedido.getUsuario().getIdUsuario()).orElse(null);
        if (usuario == null) {
            return null;
        }
        pedido.setUsuario(usuario);
        pedido.setFecha(LocalDate.now());

        int descuento = calcularPorcentajeDescuento(usuario, pedido.getCodigoDescuento());
        int montoDescuento = (int) Math.round(pedido.getSubtotal() * descuento / 100.0);

        pedido.setDescuento(descuento);
        pedido.setTotal(pedido.getSubtotal() - montoDescuento);

        return pedidoRepository.save(pedido);
    }

    public Pedido actualizar(int id, Pedido pedido) {
        Pedido existente = pedidoRepository.findById(id).orElse(null);
        if (existente == null) {
            return null;
        }
        existente.setFechaEnvio(pedido.getFechaEnvio());
        if (pedido.getComuna() != null) {
            existente.setComuna(pedido.getComuna());
        }
        if (pedido.getCalle() != null) {
            existente.setCalle(pedido.getCalle());
        }
        if (pedido.getNumero() != null) {
            existente.setNumero(pedido.getNumero());
        }
        return pedidoRepository.save(existente);
    }

    public boolean eliminar(int id) {
        if (!pedidoRepository.existsById(id)) {
            return false;
        }
        List<DetallePedido> detalles = detallePedidoRepository.findByPedidoIdPedido(id);
        detallePedidoRepository.deleteAll(detalles);
        pedidoRepository.deleteById(id);
        return true;
    }

    private int calcularPorcentajeDescuento(Usuario usuario, String codigoPedido) {
        if (usuario.getFechaNacimiento() != null) {
            int edad = Period.between(usuario.getFechaNacimiento(), LocalDate.now()).getYears();
            if (edad >= 50) {
                return 50;
            }
        }
        String codPedido = codigoPedido != null ? codigoPedido.trim().toUpperCase() : "";
        String codUsuario = usuario.getCodigoReferencia() != null ? usuario.getCodigoReferencia().trim().toUpperCase() : "";
        if ("FELICES50".equals(codPedido) || "FELICES50".equals(codUsuario)) {
            return 10;
        }
        return 0;
    }

}
