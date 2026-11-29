package com.example.streamflix.authentication.jwt;

public class InvalidJwtException extends RuntimeException
{
    public InvalidJwtException(String message, Throwable cause)
    {
        super(message, cause);
    }
}
