package com.mixturemachine.app.service.impl;

import com.fasterxml.jackson.databind.JsonNode;
import com.mixturemachine.app.model.MessageLog;
import java.time.Duration;
import java.util.*;
import org.springframework.core.env.Environment;
import org.springframework.http.*;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.*;

@Component
class MessageGateway {
    record Result(String status, String id) {}
    private final Environment env;
    private final RestClient client;

    MessageGateway(Environment env) {
        this.env = env;
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(15));
        client = RestClient.builder().requestFactory(factory).build();
    }

    Result send(MessageLog log) {
        boolean wa = log.channel().equals("WHATSAPP");
        String key = env.getProperty(wa ? "WHATSAPP_TOKEN" : "SMS_API_KEY", "");
        String phoneId = env.getProperty("WHATSAPP_PHONE_ID", "");
        if (key.isBlank() || (wa && phoneId.isBlank())) return new Result("MOCK", null);

        try {
            String url = wa ? "https://graph.facebook.com/" + env.getProperty("WHATSAPP_VERSION", "v23.0")
                + "/" + phoneId + "/messages" : "https://www.fast2sms.com/dev/bulkV2";
            var response = client.post().uri(url)
                .header(HttpHeaders.AUTHORIZATION, wa ? "Bearer " + key : key)
                .contentType(MediaType.APPLICATION_JSON)
                .body(wa ? whatsapp(log) : Map.of("route", "q", "numbers", log.phone(),
                    "message", log.body(), "udf1", log.id()))
                .retrieve().body(JsonNode.class);
            if (response == null) return new Result("UNKNOWN", null);
            if (!wa && !response.path("return").asBoolean()) return new Result("FAILED", null);
            String id = wa ? response.path("messages").path(0).path("id").asText("")
                : response.path("request_id").asText("");
            return new Result(id.isBlank() ? "UNKNOWN" : "ACCEPTED", id);
        } catch (HttpClientErrorException refused) {
            return new Result("FAILED", null);
        } catch (RestClientException unavailable) {
            return new Result("UNKNOWN", null);
        }
    }

    private Object whatsapp(MessageLog log) {
        String approved = log.templateId() == null ? "" : env.getProperty(
            "WHATSAPP_TEMPLATE_" + log.templateId().toUpperCase(Locale.ROOT), "");
        String number = "91" + log.phone();
        if (approved.isBlank()) {
            return Map.of("messaging_product", "whatsapp", "to", number,
                "type", "text", "text", Map.of("body", log.body()));
        }
        var parameter = Map.of("type", "text", "text", log.name());
        var template = Map.of("name", approved, "language", Map.of("code", "hi"),
            "components", List.of(Map.of("type", "body", "parameters", List.of(parameter))));
        return Map.of("messaging_product", "whatsapp", "to", number, "type", "template",
            "template", template);
    }
}
