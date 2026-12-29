package com.mixturemachine.app.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("contractors")
public record Contractor(@Id String id,
    String name,
    String phone,
    String site,
    boolean hasWhatsApp) {}
