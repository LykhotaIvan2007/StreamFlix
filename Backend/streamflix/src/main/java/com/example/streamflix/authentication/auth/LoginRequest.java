package com.example.streamflix.authentication.auth;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank
        String profileName,
        @NotBlank
        String email,
        @NotBlank
        String password)
{
}
