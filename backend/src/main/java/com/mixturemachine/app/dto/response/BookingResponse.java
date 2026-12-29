package com.mixturemachine.app.dto.response;

import com.mixturemachine.app.model.Booking;
import java.time.*;

public record BookingResponse(String id,
    String contractorId,
    String name,
    LocalDate date,
    String site,
    int amount,
    String note,
    String status) {
    public static BookingResponse from(Booking row) {
        return new BookingResponse(row.id(), row.contractorId(), row.name(), row.date(), row.site(), row.amount(), row.note(), row.status());
    }
}
