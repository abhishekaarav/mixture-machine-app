package com.mixturemachine.app.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.*;

@Document("attendance")
public record Attendance(@Id String id,
    String labourId,
    LocalDate date,
    String status,
    int rateThatDay) {}
