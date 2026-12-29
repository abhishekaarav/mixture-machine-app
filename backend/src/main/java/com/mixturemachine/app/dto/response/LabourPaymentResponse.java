package com.mixturemachine.app.dto.response;

import com.mixturemachine.app.model.LabourPayment;
import java.time.*;

public record LabourPaymentResponse(String id,
    String labourId,
    int amount,
    LocalDateTime paidAt,
    String site,
    String note) {
    public static LabourPaymentResponse from(LabourPayment row) {
        return new LabourPaymentResponse(row.id(), row.labourId(), row.amount(), row.paidAt(), row.site(), row.note());
    }
}
