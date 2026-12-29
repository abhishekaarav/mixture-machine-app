package com.mixturemachine.app.config;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import java.nio.charset.StandardCharsets;
import java.time.*;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Component;

@Component
public class JwtUtil {
    private final JwtEncoder encoder;
    private final JwtDecoder decoder;

    public JwtUtil(@Value("${app.secret}") String secret) {
        var bytes = secret.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) throw new IllegalArgumentException("JWT_SECRET needs at least 32 bytes");
        var key = new SecretKeySpec(bytes, "HmacSHA256");
        encoder = new NimbusJwtEncoder(new ImmutableSecret<>(key));
        decoder = NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();
    }

    public String issue() {
        var now = Instant.now();
        var claims = JwtClaimsSet.builder().subject("owner").issuedAt(now)
            .expiresAt(now.plus(Duration.ofDays(30))).build();
        return encoder.encode(JwtEncoderParameters.from(
            JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
    }

    public boolean valid(String token) {
        try {
            var jwt = decoder.decode(token);
            return "owner".equals(jwt.getSubject()) && jwt.getExpiresAt() != null;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }
}
