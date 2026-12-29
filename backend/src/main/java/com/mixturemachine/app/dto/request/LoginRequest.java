package com.mixturemachine.app.dto.request;

import jakarta.validation.constraints.*;

public record LoginRequest(@NotNull @Pattern(regexp = "[0-9]{4}") String pin) {}
