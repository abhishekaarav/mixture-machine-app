package com.mixturemachine.app.dto.request;

import jakarta.validation.constraints.*;
import static com.mixturemachine.app.dto.request.Identifiers.ID;
import java.time.*;

public record LabourPaymentRequest(
    @NotNull @Pattern(regexp = ID) String id,
    @NotNull @Pattern(regexp = ID) String labourId,
    @Positive @Max(99999999) int amount,
    @NotNull LocalDateTime paidAt,
    @Size(max = 120) String site,
    @Size(max = 500) String note) {}
