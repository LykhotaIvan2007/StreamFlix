package com.example.streamflix.profile;

import com.example.streamflix.account.AccountEntity;
import com.example.streamflix.account.AccountRepository;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.UUID;

@Service
public class ProfileService {

    private final ProfileRepository profileRepository;
    private  final PasswordEncoder passwordEncoder;
    private final AccountRepository accountRepository;
    private final Path uploadDir;

    public ProfileService(ProfileRepository profileRepository, PasswordEncoder passwordEncoder, AccountRepository accountRepository, @Value("${app.upload.dir}") String uploadDir) {
        this.profileRepository = profileRepository;
        this.passwordEncoder = passwordEncoder;
        this.accountRepository = accountRepository;
        this.uploadDir = Path.of(uploadDir).toAbsolutePath().normalize();

        try
        {
            Files.createDirectories(this.uploadDir);
        }
        catch (IOException ex)
        {
            throw new UncheckedIOException("Could not create upload directory: " + this.uploadDir, ex);
        }
    }

    public ProfileEntity createProfile(
            ProfileCreationRequest profileCreationRequest,
            MultipartFile image,
            String accountEmail
    ){

        AccountEntity account = accountRepository.findByEmail(accountEmail).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.UNAUTHORIZED)
        );

        if (!account.getIs_active()){
            throw new IllegalArgumentException("Account is not active");
        }

        String originalName = image.getOriginalFilename();
        int dotIndex = originalName == null ? -1 : originalName.lastIndexOf('.');

        if (dotIndex <= 0 || dotIndex == originalName.length() - 1) {
            throw new IllegalArgumentException("File must have an extension");
        }

        String extension = originalName.substring(dotIndex + 1).toLowerCase();

        if (!extension.equals("png") && !extension.equals("jpg") && !extension.equals("jpeg")) {
            throw new IllegalArgumentException("This extension is not supported");
        }

        String storedName = UUID.randomUUID() + "." + extension;

        try (InputStream input = image.getInputStream()) {
            Files.copy(input, uploadDir.resolve(storedName));
        } catch (IOException ex) {
            throw new UncheckedIOException("Failed to store file: " + storedName, ex);
        }


        ProfileEntity profileEntity = new ProfileEntity(
                account,
                profileCreationRequest.profileName(),
                profileCreationRequest.age(),
                storedName
        );

        return profileRepository.save(profileEntity);
    }

    public Resource getProfileImage(
            Long profileId,
            String accountEmail
    ) {
        if (profileId == null || profileId <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid profile ID");
        }

        if (!profileRepository.existsByIdAndAccount_Email(profileId, accountEmail)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile not found");
        }

        String imageName = profileRepository.findImagePathById(profileId);
        if (imageName == null || imageName.isBlank()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile image not found");
        }

        Path imagePath = uploadDir.resolve(imageName).normalize();
        if (!imagePath.startsWith(uploadDir) || !Files.isRegularFile(imagePath)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Profile image not found");
        }

        return new FileSystemResource(imagePath);
    }

    public List<ProfileResponse> getProfiles(String email) {
        return profileRepository.findProfiles(email)
                .stream()
                .map(profile -> new ProfileResponse(profile.getId(), profile.getName())).toList();
    }

}
