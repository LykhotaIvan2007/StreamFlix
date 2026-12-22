package com.example.streamflix.authentication.auth;

import com.example.streamflix.account.AccountService;
import com.example.streamflix.account.ActivateRequest;
import com.example.streamflix.authentication.jwt.RefreshTokenService;
import com.example.streamflix.authentication.jwt.JwtService;
import com.example.streamflix.mail.EmailService;
import com.example.streamflix.profile.ProfileCreationRequest;
import com.example.streamflix.profile.ProfileEntity;
import com.example.streamflix.profile.ProfileResponse;
import com.example.streamflix.profile.ProfileService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;

import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.Duration;
import java.util.List;


@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final AccountService accountService;
    private final RefreshTokenService refreshTokenService;
    private final ProfileService profileService;
    private final EmailService emailService;

    @Value("${app.jwt.expiration-minutes}")
    private long accessTokenExpirationMinutes;

    public AuthController(AuthenticationManager authenticationManager, JwtService jwtService, AccountService accountService, RefreshTokenService refreshTokenService, ProfileService profileService, EmailService emailService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.accountService = accountService;
        this.refreshTokenService = refreshTokenService;
        this.profileService = profileService;
        this.emailService = emailService;
    }


    @GetMapping("/csrf")
    public CsrfTokenResponse csrf(CsrfToken csrfToken){
        return new CsrfTokenResponse(csrfToken.getToken(), csrfToken.getHeaderName());
    }

    @PostMapping("/login")
    public ResponseEntity<UserResponse> login(
            @RequestBody @Valid LoginRequest loginRequest
    ) {
        Authentication authentication = this.authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.email(), loginRequest.password()));

        UserDetails userDetails = (UserDetails) authentication.getPrincipal();

        List<String> roles = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .toList();


        String accessToken = jwtService.generateToken(userDetails);
        String refreshToken = refreshTokenService.issue(userDetails.getUsername());

        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, refreshCookie(refreshToken, RefreshTokenService.LIFETIME).toString())
                .header(HttpHeaders.SET_COOKIE, accessCookie(accessToken, Duration.ofMinutes(accessTokenExpirationMinutes)).toString())
                .cacheControl(CacheControl.noStore())
                .body(new UserResponse(loginRequest.email(), roles));
    }

    @PostMapping(
            value = "/create-profile",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ProfileResponse> createProfile(
            @Valid @RequestPart("profile") ProfileCreationRequest profileCreationRequest,
            @RequestPart("image") MultipartFile image,
            Authentication authentication
    ) {
        ProfileEntity profile = profileService.createProfile(
                profileCreationRequest,
                image,
                authentication.getName()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(new ProfileResponse(profile.getId(), profile.getName()));
    }

    @PostMapping("/create-account")
    public ResponseEntity<String> createAccount(
            @Valid @RequestBody RegisterRequest registerRequest
    ) {
        if (!registerRequest.password().equals(registerRequest.password_check())){
            throw new IllegalArgumentException("Password not matches");
        }
        ActivateRequest result = accountService.register(registerRequest);

        String activationUrl = "http://localhost:5173/activate?token="
                + result.token() + "&id=" + result.id();

        emailService.sendEmail(
                registerRequest.email(),
                activationUrl
        );


        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .body(activationUrl);
    }

    @PostMapping("/activate")
    public ResponseEntity<Void> activate(
         @Valid @RequestBody ActivateRequest activateRequest
    ){
        accountService.activate(activateRequest);

        return ResponseEntity.status(HttpStatus.OK).build();
    }

    @PostMapping("/refresh")
    public ResponseEntity<UserResponse> refresh(
            @CookieValue(
                    name = RefreshTokenService.COOKIE_NAME,
                    required = false
            ) String refreshToken
    ) {
        UserDetails user = refreshTokenService.resolveUser(refreshToken);

        String token = jwtService.generateToken(user);

        Duration maxAge = Duration.ofMinutes(accessTokenExpirationMinutes);

        List<String> roles = user.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .toList();

        return ResponseEntity.ok()
                .cacheControl(CacheControl.noStore())
                .header(
                        HttpHeaders.SET_COOKIE,
                        accessCookie(token, maxAge).toString()
                )
                .body(new UserResponse(user.getUsername(), roles));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            @CookieValue(name = RefreshTokenService.COOKIE_NAME, required = false) String refreshToken
    ) {
        refreshTokenService.revoke(refreshToken);

        return ResponseEntity.noContent()
                .header(
                        HttpHeaders.SET_COOKIE,
                        refreshCookie("", Duration.ZERO).toString(),
                        accessCookie("", Duration.ZERO).toString()
                ).build();
    }

    @GetMapping("/me")
    public UserResponse me(Authentication authentication) {
        return toUserResponse(authentication);
    }

    private ResponseCookie refreshCookie(String value, Duration maxAge) {
        return ResponseCookie.from(RefreshTokenService.COOKIE_NAME, value)
                .httpOnly(true)
                .secure(false)
                .sameSite("Lax")
                .path("/api/auth")
                .maxAge(maxAge)
                .build();
    }

    @GetMapping("/my-profiles")
    public ResponseEntity<List<ProfileResponse>> getProfiles(
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                profileService.getProfiles(authentication.getName())
        );
    }

    private ResponseCookie accessCookie(String value, Duration maxAge) {
        return ResponseCookie.from(jwtService.ACCESS_TOKEN_COOKIE, value)
                .httpOnly(true)
                .secure(false)
                .sameSite("Lax")
                .path("/")
                .maxAge(maxAge)
                .build();
    }

    private UserResponse toUserResponse(Authentication authentication) {
        List<String> roles = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .toList();

        return new UserResponse(authentication.getName(), roles);
    }
}

