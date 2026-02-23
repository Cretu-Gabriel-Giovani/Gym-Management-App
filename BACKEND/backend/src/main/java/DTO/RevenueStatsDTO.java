// RevenueStatsDTO.java
package com.gym.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class RevenueStatsDTO {
    private String membershipType;
    private Double price;
    private Long memberCount;
    private Double totalRevenue;
}