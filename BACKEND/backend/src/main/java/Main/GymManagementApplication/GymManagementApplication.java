package com.gym;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class GymManagementApplication {

    public static void main(String[] args) {
        SpringApplication.run(GymManagementApplication.class, args);
        System.out.println("========================================");
        System.out.println("✓ Gym Management System STARTED!");
        System.out.println("========================================");
        System.out.println("Server running at: http://localhost:8080");
        System.out.println("API Endpoints:");
        System.out.println("  - http://localhost:8080/api/members");
        System.out.println("  - http://localhost:8080/api/trainers");
        System.out.println("  - http://localhost:8080/api/membership-types");
        System.out.println("  - http://localhost:8080/api/stats/members-per-trainer");
        System.out.println("  - http://localhost:8080/api/stats/revenue");
        System.out.println("========================================");
    }
}