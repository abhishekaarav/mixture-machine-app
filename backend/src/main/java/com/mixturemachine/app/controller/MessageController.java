package com.mixturemachine.app.controller;

import com.fasterxml.jackson.databind.*;
import com.mixturemachine.app.dto.request.BroadcastRequest;
import com.mixturemachine.app.service.MessageService;
import jakarta.validation.Valid;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import lombok.RequiredArgsConstructor;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {
    private final Environment env;
    private final ObjectMapper mapper;
    private final MessageService service;

    @PostMapping
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void broadcast(@Valid @RequestBody BroadcastRequest request) {
        service.enqueue(request);
    }

    private static void check(String secret, String input) {
        if (secret.isBlank() || !MessageDigest.isEqual(secret.getBytes(StandardCharsets.UTF_8),
                input.getBytes(StandardCharsets.UTF_8))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
    }

    @GetMapping("/webhook/whatsapp")
    public String verify(@RequestParam("hub.verify_token") String token,
                         @RequestParam("hub.challenge") String challenge) {
        check(env.getProperty("WHATSAPP_VERIFY_TOKEN", ""), token);
        return challenge;
    }

    @PostMapping("/webhook/whatsapp")
    public void status(@RequestHeader("X-Hub-Signature-256") String signature,
                       @RequestBody byte[] body) throws GeneralSecurityException, IOException {
        String secret = env.getProperty("WHATSAPP_APP_SECRET", "");
        if (secret.isBlank()) throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        var mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        check("sha256=" + HexFormat.of().formatHex(mac.doFinal(body)), signature);
        for (var entry : mapper.readTree(body).path("entry")) {
            for (var change : entry.path("changes")) {
                for (var item : change.path("value").path("statuses")) {
                    service.report("WHATSAPP", item.path("id").asText(""), item.path("status").asText(""));
                }
            }
        }
    }

    @PostMapping("/webhook/sms")
    public void sms(@RequestHeader(value = "X-Webhook-Token", required = false) String token,
                    @RequestBody JsonNode body) {
        String supplied = token == null ? body.path("webhook_token").asText("") : token;
        check(env.getProperty("SMS_WEBHOOK_TOKEN", ""), supplied);
        service.report("SMS", body.path("request_id").asText(""), body.path("status").asText(""));
    }
}
