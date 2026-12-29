package com.mixturemachine.app.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.*;

@Document("bookings")
public record Booking(@Id String id,
    String contractorId,
    String name,
    LocalDate date,
    String site,
    int amount,
    String note,
    String status) {}
