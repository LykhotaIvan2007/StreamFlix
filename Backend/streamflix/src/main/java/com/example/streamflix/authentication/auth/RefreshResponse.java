package com.example.streamflix.authentication.auth;

import java.util.List;

public record RefreshResponse(String username, List<String> roles) {}
