package com.example.streamflix.profile;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record ProfileCreationRequest(
        @NotBlank
        String email,
        @NotBlank
        String password,
        @NotBlank
        String profileName,
        @NotNull
        int age
) {
}
