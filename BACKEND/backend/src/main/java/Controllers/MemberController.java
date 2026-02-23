package com.gym.controller;

import com.gym.entity.Member;
import com.gym.entity.MembershipType;
import com.gym.entity.Trainer;
import com.gym.repository.MemberRepository;
import com.gym.repository.MembershipTypeRepository;
import com.gym.repository.TrainerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/members")
@CrossOrigin(origins = "*")
public class MemberController {

    @Autowired
    private MemberRepository memberRepository;

    @Autowired
    private TrainerRepository trainerRepository;

    @Autowired
    private MembershipTypeRepository membershipTypeRepository;

    // 1. CREATE
    @PostMapping
    public ResponseEntity<Member> createMember(@RequestBody Member member) {
        try {

            if (member.getTrainer() != null && member.getTrainer().getId() != null) {
                Trainer trainer = trainerRepository.findById(member.getTrainer().getId())
                        .orElseThrow(() -> new RuntimeException("Trainer not found"));
                member.setTrainer(trainer);
            } else {

                member.setTrainer(null);
            }


            if (member.getMembershipType() != null && member.getMembershipType().getId() != null) {
                MembershipType membershipType = membershipTypeRepository.findById(member.getMembershipType().getId())
                        .orElseThrow(() -> new RuntimeException("MembershipType not found"));
                member.setMembershipType(membershipType);
            }


            if (member.getExpiryDate() == null) {
                member.setExpiryDate(java.time.LocalDate.now().plusDays(30));
            }

            Member savedMember = memberRepository.save(member);
            return new ResponseEntity<>(savedMember, HttpStatus.CREATED);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }


    @GetMapping
    public ResponseEntity<List<Member>> getAllMembers() {
        try {
            List<Member> members = memberRepository.findAll();
            return new ResponseEntity<>(members, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }


    @GetMapping("/{id}")
    public ResponseEntity<Member> getMemberById(@PathVariable Long id) {
        return memberRepository.findById(id)
                .map(member -> new ResponseEntity<>(member, HttpStatus.OK))
                .orElse(new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }


    @PutMapping("/{id}")
    public ResponseEntity<Member> updateMember(@PathVariable Long id, @RequestBody Member memberDetails) {
        return memberRepository.findById(id)
                .map(member -> {
                    member.setName(memberDetails.getName());
                    member.setEmail(memberDetails.getEmail());


                    if (memberDetails.getTrainer() != null && memberDetails.getTrainer().getId() != null) {
                        Trainer trainer = trainerRepository.findById(memberDetails.getTrainer().getId())
                                .orElseThrow(() -> new RuntimeException("Trainer not found"));
                        member.setTrainer(trainer);
                    } else {

                        member.setTrainer(null);
                    }


                    if (memberDetails.getMembershipType() != null && memberDetails.getMembershipType().getId() != null) {
                        MembershipType membershipType = membershipTypeRepository.findById(memberDetails.getMembershipType().getId())
                                .orElseThrow(() -> new RuntimeException("MembershipType not found"));
                        member.setMembershipType(membershipType);
                    }

                    // UPDATE DATA EXPIRARE (daca e cazul)
                    if (memberDetails.getExpiryDate() != null) {
                        member.setExpiryDate(memberDetails.getExpiryDate());
                    }

                    Member updatedMember = memberRepository.save(member);
                    return new ResponseEntity<>(updatedMember, HttpStatus.OK);
                })
                .orElse(new ResponseEntity<>(HttpStatus.NOT_FOUND));
    }


    @DeleteMapping("/{id}")
    public ResponseEntity<HttpStatus> deleteMember(@PathVariable Long id) {
        try {
            memberRepository.deleteById(id);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }


    @GetMapping("/trainer/{trainerId}")
    public ResponseEntity<List<Member>> getMembersByTrainer(@PathVariable Long trainerId) {
        try {
            List<Member> members = memberRepository.findByTrainerId(trainerId);
            return new ResponseEntity<>(members, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}