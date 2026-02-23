package com.gym.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class AppointmentRequestDTO {
    private String title;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Long trainerId;
    private Long memberId;
}