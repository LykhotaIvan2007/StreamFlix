package com.example.streamflix.authentication.jwt;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.OffsetDateTime;
import java.util.Optional;

public interface RefreshRepository extends JpaRepository<RefreshEntity, String> {

    Optional<RefreshEntity> findByTokenHashAndExpiresAtAfter(
            String tokenHash, OffsetDateTime now);

    @Modifying
    @Query("delete from RefreshEntity r where r.expiresAt <= :now")
    int deleteExpired(@Param("now") OffsetDateTime now);

}