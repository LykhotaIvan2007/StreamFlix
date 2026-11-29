package com.example.streamflix.account;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

public record ActivateRequest(
        @NotBlank
        String token,
        @NotNull
        Long id
) {
}
