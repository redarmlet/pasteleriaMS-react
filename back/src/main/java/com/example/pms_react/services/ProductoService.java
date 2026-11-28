package com.example.pms_react.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.pms_react.models.entities.Producto;
import com.example.pms_react.repository.CategoriaRepository;
import com.example.pms_react.repository.ProductoRepository;

@Service
public class ProductoService {

    @Autowired
    private ProductoRepository productoRepository;

    @Autowired
    private CategoriaRepository categoriaRepository;

    public List<Producto> obtenerTodo(){
        return productoRepository.findAll();
    }

    public Producto obtenerPorId(int id){
        return productoRepository.findById(id).orElse(null);
    }

    public List<Producto> obtenerPorCategoria(int idCategoria){
        return productoRepository.findByCategoriaIdCategoria(idCategoria);
    }

    public Producto guardar(Producto producto){
        producto.setCategoria(categoriaRepository.findById(producto.getCategoria().getIdCategoria()).orElse(null));
        return productoRepository.save(producto);
    }

    public Producto actualizar(int id, Producto producto){
        Producto existente = productoRepository.findById(id).orElse(null);
        if (existente == null) {
            return null;
        }
        existente.setCodigo(producto.getCodigo());
        existente.setTitulo(producto.getTitulo());
        existente.setImagen(producto.getImagen());
        existente.setPrecio(producto.getPrecio());
        existente.setDescripcion(producto.getDescripcion());
        existente.setPermiteMensaje(producto.isPermiteMensaje());
        existente.setCategoria(categoriaRepository.findById(producto.getCategoria().getIdCategoria()).orElse(null));
        return productoRepository.save(existente);
    }

    public boolean eliminar(int id){
        if (!productoRepository.existsById(id)) {
            return false;
        }
        productoRepository.deleteById(id);
        return true;
    }

}
