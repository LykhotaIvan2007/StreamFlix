package com.example.streamflix.account;

import com.example.streamflix.authentication.auth.Role;
import jakarta.persistence.*;

import java.time.OffsetDateTime;

@Entity
@Table(name = "accounts")
public class AccountEntity {

    @Id
    @Column(name = "account_id")
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "email", nullable = false, unique = true)
    private String email;

    @Column(name = "password", nullable = false)
    private String password;

    @Column(name = "first_activation_date")
    private OffsetDateTime firstActivationDate;

    @Column(name = "hashed_activation_token")
    private String hashed_activation_token;

    @Column(name = "is_active", nullable = false)
    private Boolean is_active;

    @Column(name = "invitation_discount_activation_date")
    private OffsetDateTime invitation_discount_activation_date;

    @Column(name = "last_payment_date")
    private OffsetDateTime last_payment_date;

    @Column(name = "hashed_password_token")
    private String hashed_password_token;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false)
    private Role role;

    public AccountEntity() {
    }

    public AccountEntity(String email, String password, OffsetDateTime firstActivationDate, String hashed_activation_token, Boolean is_active, OffsetDateTime invitation_discount_activation_date, OffsetDateTime last_payment_date, String hashed_password_token, Role role) {
        this.email = email;
        this.password = password;
        this.firstActivationDate = firstActivationDate;
        this.hashed_activation_token = hashed_activation_token;
        this.is_active = is_active;
        this.invitation_discount_activation_date = invitation_discount_activation_date;
        this.last_payment_date = last_payment_date;
        this.hashed_password_token = hashed_password_token;
        this.role = role;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public OffsetDateTime getFirstActivationDate() {
        return firstActivationDate;
    }

    public void setFirstActivationDate(OffsetDateTime firstActivationDate) {
        this.firstActivationDate = firstActivationDate;
    }

    public String getHashed_activation_token() {
        return hashed_activation_token;
    }

    public void setHashed_activation_token(String hashed_activation_token) {
        this.hashed_activation_token = hashed_activation_token;
    }

    public Boolean getIs_active() {
        return is_active;
    }

    public void setIs_active(Boolean is_active) {
        this.is_active = is_active;
    }

    public OffsetDateTime getLast_payment_date() {
        return last_payment_date;
    }

    public void setLast_payment_date(OffsetDateTime last_payment_date) {
        this.last_payment_date = last_payment_date;
    }

    public OffsetDateTime getInvitation_discount_activation_date() {
        return invitation_discount_activation_date;
    }

    public void setInvitation_discount_activation_date(OffsetDateTime invitation_discount_activation_date) {
        this.invitation_discount_activation_date = invitation_discount_activation_date;
    }

    public String getHashed_password_token() {
        return hashed_password_token;
    }

    public void setHashed_password_token(String hashed_password_token) {
        this.hashed_password_token = hashed_password_token;
    }

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }
}
