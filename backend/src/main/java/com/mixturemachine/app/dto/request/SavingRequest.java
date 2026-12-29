package com.mixturemachine.app.dto.request;

import jakarta.validation.constraints.*;
import static com.mixturemachine.app.dto.request.Identifiers.ID;
import java.time.*;

public record SavingRequest(
    @NotNull @Pattern(regexp = ID) String id,
    @Positive @Max(99999999) int amount,
    @NotNull LocalDate date,
    @Size(max = 500) String note) {}
