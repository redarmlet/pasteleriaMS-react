package com.example.pms_react.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.pms_react.models.entities.DetallePedido;
import com.example.pms_react.services.DetallePedidoService;

@CrossOrigin(origins = "*")
@RequestMapping("/api/detallePedido")
@RestController
public class DetallePedidoController {

    @Autowired
    private DetallePedidoService detallePedidoService;

    @GetMapping("")
    public List<DetallePedido> obtenerTodosLosDetalles() {
        return detallePedidoService.obtenerTodo();
    }

    @GetMapping("/{id}")
    public ResponseEntity<DetallePedido> obtenerDetallePorId(@PathVariable int id) {
        DetallePedido detalle = detallePedidoService.obtenerPorId(id);
        if (detalle == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(detalle);
    }

    @GetMapping("/pedido/{idPedido}")
    public List<DetallePedido> obtenerDetallesPorPedido(@PathVariable int idPedido) {
        return detallePedidoService.obtenerPorPedido(idPedido);
    }

    @PostMapping("")
    public ResponseEntity<DetallePedido> crearDetalle(@RequestBody DetallePedido detalle) {
        DetallePedido creado = detallePedidoService.guardar(detalle);
        if (creado == null) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.status(HttpStatus.CREATED).body(creado);
    }

    @PutMapping("/{id}")
    public ResponseEntity<DetallePedido> actualizarDetalle(@PathVariable int id, @RequestBody DetallePedido detalle) {
        DetallePedido actualizado = detallePedidoService.actualizar(id, detalle);
        if (actualizado == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(actualizado);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarDetalle(@PathVariable int id) {
        if (!detallePedidoService.eliminar(id)) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.noContent().build();
    }

}
