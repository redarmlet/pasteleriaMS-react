package com.example.pms_react.models.dto;

import lombok.Data;

@Data
public class LoginRequest {
    private String correo;
    private String password;
}
