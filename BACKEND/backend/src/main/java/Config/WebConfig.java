package com.gym.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**") // Permite toate rutele
                .allowedOrigins("*") // Permite cereri de la orice IP (Expo/Simulator)
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS");
    }
}