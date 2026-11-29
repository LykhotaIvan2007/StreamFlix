package com.example.streamflix.profile;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ProfileRepository extends JpaRepository<ProfileEntity, Long> {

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
}
