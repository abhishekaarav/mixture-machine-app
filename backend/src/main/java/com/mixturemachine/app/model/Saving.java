package com.mixturemachine.app.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.*;

@Document("savings")
public record Saving(@Id String id,
    int amount,
    LocalDate date,
    String note) {}
