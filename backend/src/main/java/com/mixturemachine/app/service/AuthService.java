package com.mixturemachine.app.service;

import com.mixturemachine.app.config.JwtUtil;
import com.mixturemachine.app.dto.response.LoginResponse;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {
    private final byte[] pin;
    private final JwtUtil jwt;
    private int failures;
    private long blockedUntil;

    public AuthService(@Value("${app.pin}") String pin, JwtUtil jwt) {
        if (!pin.matches("[0-9]{4}")) throw new IllegalArgumentException("Set a four digit APP_LOGIN_PIN");
        this.pin = pin.getBytes(StandardCharsets.US_ASCII);
        this.jwt = jwt;
    }

    // One owner, one Render instance. Never trust client-provided forwarding headers.
    public synchronized LoginResponse login(String candidate) {
        long now = System.currentTimeMillis();
        if (now < blockedUntil) throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
        if (!MessageDigest.isEqual(pin, candidate.getBytes(StandardCharsets.US_ASCII))) {
            if (++failures >= 5) blockedUntil = now + 60_000L * Math.min(failures - 4, 15);
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }
        failures = 0;
        return new LoginResponse(jwt.issue());
    }
}
