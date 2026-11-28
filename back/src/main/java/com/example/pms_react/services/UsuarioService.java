package com.example.pms_react.services;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.pms_react.models.entities.Usuario;
import com.example.pms_react.repository.UsuarioRepository;

@Service
public class UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public List<Usuario> obtenerTodo(){
        return usuarioRepository.findAll();
    }

    public Usuario obtenerPorId(int id){
        return usuarioRepository.findById(id).orElse(null);
    }

    public Usuario obtenerPorCorreo(String correo){
        return usuarioRepository.findByCorreo(correo.trim().toLowerCase()).orElse(null);
    }

    public Usuario guardar(Usuario usuario){
        usuario.setCorreo(usuario.getCorreo().trim().toLowerCase());
        if (usuario.getTipo() == null || usuario.getTipo().isBlank()) {
            usuario.setTipo("cliente");
        }
        if (usuario.getFechaRegistro() == null) {
            usuario.setFechaRegistro(LocalDate.now());
        }
        usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));
        return usuarioRepository.save(usuario);
    }

    public Usuario actualizar(int id, Usuario usuario){
        Usuario existente = usuarioRepository.findById(id).orElse(null);
        if (existente == null) {
            return null;
        }
        existente.setTipo(usuario.getTipo());
        existente.setNombre(usuario.getNombre());
        existente.setApellido(usuario.getApellido());
        existente.setCorreo(usuario.getCorreo().trim().toLowerCase());
        if (usuario.getPassword() != null && !usuario.getPassword().isBlank()) {
            existente.setPassword(passwordEncoder.encode(usuario.getPassword()));
        }
        existente.setFechaNacimiento(usuario.getFechaNacimiento());
        existente.setComuna(usuario.getComuna());
        existente.setCalle(usuario.getCalle());
        existente.setNumero(usuario.getNumero());
        existente.setCodigoReferencia(usuario.getCodigoReferencia());
        return usuarioRepository.save(existente);
    }

    public boolean eliminar(int id){
        if (!usuarioRepository.existsById(id)) {
            return false;
        }
        usuarioRepository.deleteById(id);
        return true;
    }

}
