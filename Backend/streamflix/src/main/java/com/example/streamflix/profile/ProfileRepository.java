package com.example.streamflix.profile;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProfileRepository extends JpaRepository<ProfileEntity, Long> {

    boolean existsByIdAndAccount_Email(Long profileId, String email);

    @Query("""
        select p.id
        from ProfileEntity p
        where p.account.email = :email
          and p.name = :name
        """)
    Long findProfileIdByAccountEmailAndProfileName(
            @Param("name") String profileName,
            @Param("email") String accountEmail
    );

    @Query("""
        select p.image_path
        from ProfileEntity p
        where p.id = :id
        """)
    String findImagePathById(
            @Param("id") Long id
    );

    @Query("""
        select p
        from ProfileEntity p
        where p.account.email = :email
        """)
    List<ProfileEntity> findProfiles(
            @Param("email") String email
    );
}
