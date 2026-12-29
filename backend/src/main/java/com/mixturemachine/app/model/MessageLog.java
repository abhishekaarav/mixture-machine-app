package com.mixturemachine.app.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.*;

@Document("logs")
public record MessageLog(@Id String id,
    String name,
    String phone,
    String channel,
    String body,
    String status,
    Instant createdAt,
    String providerId,
    String templateId) {}
