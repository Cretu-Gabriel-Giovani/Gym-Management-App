package com.gym.controller;

import com.gym.dto.RevenueStatsDTO;
import com.gym.dto.TrainerStatsDTO;
import com.gym.repository.MemberRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/stats")
@CrossOrigin(origins = "*")
public class StatsController {

    @Autowired
    private MemberRepository memberRepository;

    // CUSTOM QUERY 1: Membri per antrenor
    @GetMapping("/members-per-trainer")
    public ResponseEntity<List<TrainerStatsDTO>> getMembersPerTrainer() {
        try {
            List<Object[]> results = memberRepository.getMembersPerTrainer();
            List<TrainerStatsDTO> stats = new ArrayList<>();

            for (Object[] result : results) {
                TrainerStatsDTO dto = new TrainerStatsDTO();
                dto.setTrainerId(((Number) result[0]).longValue());
                dto.setTrainerName((String) result[1]);
                dto.setMemberCount(((Number) result[2]).longValue());
                stats.add(dto);
            }

            return new ResponseEntity<>(stats, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // CUSTOM QUERY 2: Venit per tip de abonament
    @GetMapping("/revenue")
    public ResponseEntity<List<RevenueStatsDTO>> getRevenueStats() {
        try {
            List<Object[]> results = memberRepository.getRevenueByMembershipType();
            List<RevenueStatsDTO> stats = new ArrayList<>();

            for (Object[] result : results) {
                RevenueStatsDTO dto = new RevenueStatsDTO();
                dto.setMembershipType((String) result[0]);
                dto.setPrice((Double) result[1]);
                dto.setMemberCount(((Number) result[2]).longValue());
                dto.setTotalRevenue(result[3] != null ? (Double) result[3] : 0.0);
                stats.add(dto);
            }

            return new ResponseEntity<>(stats, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}