package com.mixturemachine.app.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.*;

@Document("payments")
public record LabourPayment(@Id String id,
    String labourId,
    int amount,
    LocalDateTime paidAt,
    String site,
    String note) {}
