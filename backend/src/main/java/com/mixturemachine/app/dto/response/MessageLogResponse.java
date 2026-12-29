package com.mixturemachine.app.dto.response;

import com.mixturemachine.app.model.MessageLog;
import java.time.*;

public record MessageLogResponse(String id,
    String name,
    String phone,
    String channel,
    String body,
    String status,
    Instant createdAt,
    String templateId) {
    public static MessageLogResponse from(MessageLog row) {
        return new MessageLogResponse(row.id(), row.name(), row.phone(), row.channel(), row.body(), row.status(), row.createdAt(), row.templateId());
    }
}
