package com.mixturemachine.app.dto.request;

import jakarta.validation.constraints.*;
import static com.mixturemachine.app.dto.request.Identifiers.ID;
import java.time.*;

public record AttendanceRequest(
    @NotNull @Pattern(regexp = ID) String labourId,
    @NotNull @PastOrPresent LocalDate date,
    @NotNull @Pattern(regexp = "P|A") String status,
    @Positive @Max(99999999) int rateThatDay) {}
