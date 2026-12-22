package com.example.streamflix.account;

import com.example.streamflix.authentication.auth.LoginRequest;
import com.example.streamflix.authentication.auth.RegisterRequest;
import com.example.streamflix.authentication.auth.Role;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.ott.InvalidOneTimeTokenException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Base64;
import java.util.HexFormat;
import org.springframework.transaction.annotation.Transactional;

import javax.security.auth.login.AccountNotFoundException;

@Service
public class AccountService {

    private final AccountRepository accountRepository;
    private final PasswordEncoder passwordEncoder;

    public AccountService(AccountRepository accountRepository, PasswordEncoder passwordEncoder) {
        this.accountRepository = accountRepository;
        this.passwordEncoder = passwordEncoder;
    }


    public ActivateRequest register(
            @Valid RegisterRequest registerRequest
    ) {
        String rawToken = generateToken();

        AccountEntity accountEntity = new AccountEntity(
                registerRequest.email(),
                passwordEncoder.encode(registerRequest.password()),
                null,
                this.hashToken(rawToken),
                false,
                null,
                null,
                null,
                Role.USER
        );

        AccountEntity saved = accountRepository.save(accountEntity);

        return new ActivateRequest(
                rawToken,
                saved.getId()
        );

    }

    @Transactional
    public void activate(ActivateRequest request) {
        int updated = accountRepository.activate(
                request.id(),
                hashToken(request.token()),
                OffsetDateTime.now(ZoneOffset.UTC)
        );

        if (updated == 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Activation token is invalid or already used");
        }
    }



    private final SecureRandom random = new SecureRandom();

    private String generateToken() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private String hashToken(String token) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 is unavailable", e);
        }
    }
}
