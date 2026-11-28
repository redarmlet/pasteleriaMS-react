package com.example.pms_react.services;

import java.time.LocalDate;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.example.pms_react.models.dto.AuthResponse;
import com.example.pms_react.models.dto.LoginRequest;
import com.example.pms_react.models.entities.Usuario;
import com.example.pms_react.repository.UsuarioRepository;
import com.example.pms_react.security.JwtService;

@Service
public class AuthService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    public boolean registrar(Usuario usuario) {
        String correo = usuario.getCorreo().trim().toLowerCase();
        if (usuarioRepository.existsByCorreo(correo)) {
            return false;
        }
        usuario.setCorreo(correo);
        usuario.setTipo("cliente");
        if (usuario.getFechaRegistro() == null) {
            usuario.setFechaRegistro(LocalDate.now());
        }
        usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));
        usuarioRepository.save(usuario);
        return true;
    }

    public AuthResponse login(LoginRequest request) {
        String correo = request.getCorreo().trim().toLowerCase();
        Usuario usuario = usuarioRepository.findByCorreo(correo).orElse(null);
        if (usuario == null || !passwordEncoder.matches(request.getPassword(), usuario.getPassword())) {
            return null;
        }
        String rol = usuario.getTipo().trim().toUpperCase();
        String token = jwtService.generarToken(usuario.getCorreo(), rol);
        return new AuthResponse(token, "Bearer", rol, jwtService.getExpiracionSegundos());
    }

}
