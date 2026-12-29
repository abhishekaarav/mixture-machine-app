package com.mixturemachine.app.dto.response;

import com.mixturemachine.app.model.Saving;
import java.time.*;

public record SavingResponse(String id,
    int amount,
    LocalDate date,
    String note) {
    public static SavingResponse from(Saving row) {
        return new SavingResponse(row.id(), row.amount(), row.date(), row.note());
    }
}
