package com.example.streamflix.account;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.OffsetDateTime;
import java.util.Optional;

public interface AccountRepository extends JpaRepository<AccountEntity, Long> {
    Optional<AccountEntity> findByEmail(String email);

    @Modifying
    @Query("""
    update AccountEntity a
    set a.is_active = true, a.hashed_activation_token = null, a.firstActivationDate = :activatedAt
    where a.id = :id
      and a.is_active = false
      and a.hashed_activation_token = :tokenHash
    """)
    int activate(
            @Param("id") Long id,
            @Param("tokenHash") String tokenHash,
            @Param("activatedAt") OffsetDateTime activatedAt
    );
}
