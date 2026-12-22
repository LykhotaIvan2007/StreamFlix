package com.example.streamflix.authentication.auth;

import java.util.List;

public record AuthResponse(Long profileId, List<String> roles) {}
