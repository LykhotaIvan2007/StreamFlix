package com.example.streamflix.authentication.auth;

import java.util.List;

public record UserResponse(String username, List<String> roles) {}
