package com.mixturemachine.app.dto.request;

import jakarta.validation.constraints.*;
import static com.mixturemachine.app.dto.request.Identifiers.ID;
import java.time.*;

public record BookingRequest(
    @NotNull @Pattern(regexp = ID) String id,
    @NotNull @Pattern(regexp = ID) String contractorId,
    @NotBlank @Size(max = 80) String name,
    @NotNull LocalDate date,
    @NotBlank @Size(max = 120) String site,
    @PositiveOrZero @Max(99999999) int amount,
    @Size(max = 500) String note,
    @NotNull @Pattern(regexp = "BOOKED|COMPLETED|CANCELLED") String status) {}
