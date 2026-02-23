package com.gym.controller;

import com.gym.dto.AppointmentRequestDTO;
import com.gym.entity.Appointment;
import com.gym.entity.Member;
import com.gym.entity.Trainer;
import com.gym.repository.AppointmentRepository;
import com.gym.repository.MemberRepository;
import com.gym.repository.TrainerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
@CrossOrigin(origins = "*")
public class AppointmentController {

    @Autowired
    private AppointmentRepository appointmentRepository;

    @Autowired
    private TrainerRepository trainerRepository;

    @Autowired
    private MemberRepository memberRepository;


    @GetMapping
    public List<Appointment> getAllAppointments() {
        return appointmentRepository.findAll();
    }


    @PostMapping
    public ResponseEntity<?> createAppointment(@RequestBody AppointmentRequestDTO request) {
        try {
            Appointment appointment = new Appointment();
            appointment.setTitle(request.getTitle());
            appointment.setStartTime(request.getStartTime());
            appointment.setEndTime(request.getEndTime());


            if (request.getTrainerId() != null) {
                Trainer trainer = trainerRepository.findById(request.getTrainerId())
                        .orElseThrow(() -> new RuntimeException("Trainer not found"));
                appointment.setTrainer(trainer);
            }


            if (request.getMemberId() != null) {
                Member member = memberRepository.findById(request.getMemberId())
                        .orElseThrow(() -> new RuntimeException("Member not found"));
                appointment.setMember(member);
            }


            if (appointment.getTitle() == null || appointment.getTitle().isEmpty()) {
                String tName = appointment.getTrainer() != null ? appointment.getTrainer().getName() : "Antrenor";
                String mName = appointment.getMember() != null ? appointment.getMember().getName() : "Membru";
                appointment.setTitle(mName + " cu " + tName);
            }

            Appointment saved = appointmentRepository.save(appointment);
            return new ResponseEntity<>(saved, HttpStatus.CREATED);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>("Eroare la salvare: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }


    @DeleteMapping("/{id}")
    public void deleteAppointment(@PathVariable Long id) {
        appointmentRepository.deleteById(id);
    }
}