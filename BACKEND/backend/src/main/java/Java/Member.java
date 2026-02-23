package com.gym.entity;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "members")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    // --- Data Expirării ---
    @Column(name = "expiry_date")
    private LocalDate expiryDate;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "membership_type_id", nullable = false)
    @JsonIgnoreProperties("members")
    private MembershipType membershipType;

    // --- FIX AICI: ---
    // @ManyToOne foloseste 'optional', iar @JoinColumn foloseste 'nullable'
    @ManyToOne(fetch = FetchType.EAGER, optional = true)
    @JoinColumn(name = "trainer_id", nullable = true)
    @JsonIgnoreProperties("members")
    private Trainer trainer;
}