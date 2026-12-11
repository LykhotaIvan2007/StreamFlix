package com.example.streamflix.authentication.jwt;

import com.example.streamflix.account.AccountEntity;
import com.example.streamflix.account.AccountRepository;
import com.example.streamflix.account.DatabaseUserDetailsService;
import com.example.streamflix.profile.ProfileRepository;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class RefreshTokenService {

    public static final String COOKIE_NAME = "REFRESH_TOKEN";
    public static final Duration LIFETIME = Duration.ofDays(1);

    private final SecureRandom random = new SecureRandom();
    private final RefreshRepository refreshRepository;
    private final AccountRepository accountRepository;
    private final DatabaseUserDetailsService userDetailsService;

    public RefreshTokenService(
            RefreshRepository refreshRepository,
            AccountRepository accountRepository,
            DatabaseUserDetailsService userDetailsService
    ) {
        this.refreshRepository = refreshRepository;
        this.accountRepository = accountRepository;
        this.userDetailsService = userDetailsService;
    }

    public String issue(String email) {
        AccountEntity user = accountRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        OffsetDateTime expiresAt = OffsetDateTime.now(ZoneOffset.UTC).plus(LIFETIME);
        refreshRepository.save(new RefreshEntity(hash(token), user, expiresAt));

        return token;
    }

    @Transactional(readOnly = true)
    public UserDetails resolveUser(String token) {
        if (token == null || token.isBlank()) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED);
        }

        RefreshEntity refresh = refreshRepository
                .findByTokenHashAndExpiresAtAfter(hash(token), OffsetDateTime.now(ZoneOffset.UTC))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));

        return userDetailsService.loadUserByUsername(refresh.getUser().getEmail());
    }

    @Scheduled(cron = "0 0 3 * * *", zone = "Europe/Amsterdam")
    @Transactional
    public void cleanExpiredTokens() {
        refreshRepository.deleteExpired(OffsetDateTime.now(ZoneOffset.UTC));
    }

    public void revoke(String token) {
        if (token != null && !token.isBlank()) {
            refreshRepository.deleteById(hash(token));
        }
    }

    private static String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("SHA-256 is unavailable", ex);
        }
    }
}