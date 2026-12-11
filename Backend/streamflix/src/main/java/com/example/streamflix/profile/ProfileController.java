package com.example.streamflix.profile;

import com.example.streamflix.authentication.jwt.RefreshTokenService;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    @GetMapping("/{profileId}/image")
    public ResponseEntity<Resource> getProfileImage(
            @PathVariable("profileId") Long profileId,
            Authentication authentication
    ) {
        Resource image = profileService.getProfileImage(
                profileId,
                authentication.getName()
        );

        MediaType contentType = image.getFilename().endsWith(".png")
                ? MediaType.IMAGE_PNG
                : MediaType.IMAGE_JPEG;

        return ResponseEntity.ok()
                .contentType(contentType)
                .body(image);
    }


}
