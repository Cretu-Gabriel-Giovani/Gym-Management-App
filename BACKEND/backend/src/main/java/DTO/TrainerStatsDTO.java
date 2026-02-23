// TrainerStatsDTO.java
package com.gym.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TrainerStatsDTO {
    private Long trainerId;
    private String trainerName;
    private Long memberCount;
}