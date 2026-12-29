package com.mixturemachine.app.dto.request;

import jakarta.validation.constraints.*;
import java.util.Set;
import static com.mixturemachine.app.dto.request.Identifiers.ID;

public record BroadcastRequest(
    @NotNull @Pattern(regexp = ID) String id,
    @NotNull @Pattern(regexp = "contractors|labours|all") String audience,
    @NotEmpty Set<@NotNull @Pattern(regexp = ID) String> recipients,
    @NotBlank @Size(max = 500) String body) {}
