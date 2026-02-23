package com.gym.service;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class OpenAIService {

    // ⚠️ PUNE AICI CHEIA TA DE LA GROQ (gsk_...)
    private static final String API_KEY = "codul tau de api";

    private static final String GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

    public String getAnswer(String userMessage) {
        try {
            RestTemplate restTemplate = new RestTemplate();

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Bearer " + API_KEY);

            Map<String, String> messageMap = new HashMap<>();
            messageMap.put("role", "user");
            messageMap.put("content", userMessage);

            Map<String, Object> requestBody = new HashMap<>();


            requestBody.put("model", "llama-3.3-70b-versatile");


            requestBody.put("messages", List.of(messageMap));

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

            ResponseEntity<Map> response = restTemplate.postForEntity(GROQ_URL, entity, Map.class);

            Map<String, Object> responseBody = response.getBody();
            if (responseBody != null) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) responseBody.get("choices");
                if (choices != null && !choices.isEmpty()) {
                    Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
                    return (String) message.get("content");
                }
            }
            return "Eroare: Nu am primit răspuns de la Groq.";

        } catch (Exception e) {
            e.printStackTrace();
            return "Eroare AI: " + e.getMessage();
        }
    }
}