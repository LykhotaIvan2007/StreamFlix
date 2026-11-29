package com.example.streamflix.authentication.auth;

public record CsrfTokenResponse(
        String token, String headerName
) {
}
