package com.mixturemachine.app.dto.request;

import jakarta.validation.constraints.*;
import static com.mixturemachine.app.dto.request.Identifiers.ID;

public record ContractorRequest(
    @NotNull @Pattern(regexp = ID) String id,
    @NotBlank @Size(max = 80) String name,
    @NotNull @Pattern(regexp = "[6-9][0-9]{9}") String phone,
    @Size(max = 120) String site,
    boolean hasWhatsApp) {}
