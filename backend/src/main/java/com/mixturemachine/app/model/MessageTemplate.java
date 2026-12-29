package com.mixturemachine.app.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("templates")
public record MessageTemplate(@Id String id,
    String title,
    String body) {}
