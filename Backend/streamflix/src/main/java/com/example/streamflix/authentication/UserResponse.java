package com.example.streamflix.authentication;

import java.util.List;

public record UserResponse(String username, List<String> roles){

}
