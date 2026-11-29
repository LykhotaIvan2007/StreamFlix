package com.example.streamflix.profile;

import com.example.streamflix.account.AccountEntity;
import com.example.streamflix.account.AccountRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProfileService {

    private final ProfileRepository profileRepository;
    private  final PasswordEncoder passwordEncoder;
    private final AccountRepository accountRepository;

    public ProfileService(ProfileRepository profileRepository, PasswordEncoder passwordEncoder, AccountRepository accountRepository) {
        this.profileRepository = profileRepository;
        this.passwordEncoder = passwordEncoder;
        this.accountRepository = accountRepository;
    }

    public void createProfile(
            ProfileCreationRequest profileCreationRequest
    ){

        AccountEntity account = accountRepository.findByEmail(profileCreationRequest.email()).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.UNAUTHORIZED)
        );

        if (!account.getIs_active()){
            throw new IllegalArgumentException("Account is not active");
        }

        if (!passwordEncoder.matches(profileCreationRequest.password(), account.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Password incorrect");
        }

        ProfileEntity profileEntity = new ProfileEntity(
                account,
                profileCreationRequest.profileName(),
                profileCreationRequest.age()
        );

        profileRepository.save(profileEntity);
    }

    public long findProfileId(
            String accountEmail,
            String profileName
    ){
        return profileRepository.findProfileIdByAccountEmailAndProfileName(profileName, accountEmail);
    }

}
