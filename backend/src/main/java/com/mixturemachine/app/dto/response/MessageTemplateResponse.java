package com.mixturemachine.app.dto.response;

import com.mixturemachine.app.model.MessageTemplate;

public record MessageTemplateResponse(String id,
    String title,
    String body) {
    public static MessageTemplateResponse from(MessageTemplate row) {
        return new MessageTemplateResponse(row.id(), row.title(), row.body());
    }
}
