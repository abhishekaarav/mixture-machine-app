package com.mixturemachine.app.controller;

import com.mixturemachine.app.dto.request.LoginRequest;
import com.mixturemachine.app.dto.response.LoginResponse;
import com.mixturemachine.app.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class AuthController {
    private final AuthService auth;

    @PostMapping("/api/auth/login")
    public LoginResponse login(@Valid @RequestBody LoginRequest request) {
        return auth.login(request.pin());
    }

    @GetMapping("/health")
    public String health() {
        return "ok";
    }
}
