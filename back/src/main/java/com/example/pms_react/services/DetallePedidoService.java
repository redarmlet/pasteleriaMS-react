package com.example.pms_react.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.pms_react.models.entities.DetallePedido;
import com.example.pms_react.models.entities.Pedido;
import com.example.pms_react.models.entities.Producto;
import com.example.pms_react.repository.DetallePedidoRepository;
import com.example.pms_react.repository.PedidoRepository;
import com.example.pms_react.repository.ProductoRepository;

@Service
public class DetallePedidoService {

    @Autowired
    private DetallePedidoRepository detallePedidoRepository;

    @Autowired
    private PedidoRepository pedidoRepository;

    @Autowired
    private ProductoRepository productoRepository;

    public List<DetallePedido> obtenerTodo() {
        return detallePedidoRepository.findAll();
    }

    public DetallePedido obtenerPorId(int id) {
        return detallePedidoRepository.findById(id).orElse(null);
    }

    public List<DetallePedido> obtenerPorPedido(int idPedido) {
        return detallePedidoRepository.findByPedidoIdPedido(idPedido);
    }

    public DetallePedido guardar(DetallePedido detalle) {
        Pedido pedido = pedidoRepository.findById(detalle.getPedido().getIdPedido()).orElse(null);
        Producto producto = productoRepository.findById(detalle.getProducto().getIdProducto()).orElse(null);
        if (pedido == null || producto == null) {
            return null;
        }
        detalle.setPedido(pedido);
        detalle.setProducto(producto);
        detalle.setPrecioUnitario(producto.getPrecio());
        return detallePedidoRepository.save(detalle);
    }

    public DetallePedido actualizar(int id, DetallePedido detalle) {
        DetallePedido existente = detallePedidoRepository.findById(id).orElse(null);
        if (existente == null) {
            return null;
        }
        Pedido pedido = pedidoRepository.findById(detalle.getPedido().getIdPedido()).orElse(null);
        Producto producto = productoRepository.findById(detalle.getProducto().getIdProducto()).orElse(null);
        if (pedido == null || producto == null) {
            return null;
        }
        existente.setPedido(pedido);
        existente.setProducto(producto);
        existente.setCantidad(detalle.getCantidad());
        existente.setPrecioUnitario(producto.getPrecio());
        existente.setMensajePersonalizado(detalle.getMensajePersonalizado());
        return detallePedidoRepository.save(existente);
    }

    public boolean eliminar(int id) {
        if (!detallePedidoRepository.existsById(id)) {
            return false;
        }
        detallePedidoRepository.deleteById(id);
        return true;
    }

}
