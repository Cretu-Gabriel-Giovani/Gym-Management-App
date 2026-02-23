// MemberRepository.java
package com.gym.repository;

import com.gym.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;

import java.util.List;
import java.util.Map;

@Repository
public interface MemberRepository extends JpaRepository<Member, Long> {

    List<Member> findByTrainerId(Long trainerId);

    // Găsește membrii EXPIRAȚI (data < azi)
    List<Member> findByExpiryDateBefore(LocalDate date);

    // --- METODĂ NOUĂ: Găsește membrii ACTIVI (data >= azi) ---
    List<Member> findByExpiryDateGreaterThanEqual(LocalDate date);


    // Query custom pentru statistici: număr membri per antrenor
    @Query("SELECT t.id as trainerId, t.name as trainerName, COUNT(m.id) as memberCount " +
            "FROM Trainer t LEFT JOIN t.members m GROUP BY t.id, t.name")
    List<Object[]> getMembersPerTrainer();

    // Query custom pentru venit potențial per tip de abonament
    @Query("SELECT mt.type as membershipType, mt.price as price, COUNT(m.id) as memberCount, " +
            "SUM(mt.price) as totalRevenue " +
            "FROM MembershipType mt LEFT JOIN mt.members m GROUP BY mt.id, mt.type, mt.price")
    List<Object[]> getRevenueByMembershipType();


}
