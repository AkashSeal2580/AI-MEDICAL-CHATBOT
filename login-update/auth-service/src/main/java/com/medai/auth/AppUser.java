package com.medai.auth;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class AppUser {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    @Column(nullable = false, length = 100)
    String name;

    @Column(nullable = false, unique = true, length = 190)
    String email;

    @Column(nullable = false, length = 100)
    String passwordHash;

    @Column(nullable = false, length = 20)
    String role = "PATIENT";
}
