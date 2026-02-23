package com.gym.controller;

import com.gym.dto.ChatRequestDTO;
import com.gym.dto.ChatResponseDTO;
import com.gym.entity.Member;
import com.gym.repository.MemberRepository;
import com.gym.service.EmailService;
import com.gym.service.OpenAIService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import jakarta.servlet.http.HttpSession;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "*")
public class ChatController {

    @Autowired
    private OpenAIService aiService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private MemberRepository memberRepository;

    @PostMapping
    public ResponseEntity<ChatResponseDTO> chat(@RequestBody ChatRequestDTO request, HttpSession session) {
        try {
            String userMessage = request.getMessage(); // Nu mai facem toLowerCase imediat, păstrăm textul original pentru AI
            String botResponse = "";

            // 1. GESTIONARE ISTORIC (MEMORIE)
            // Recuperăm istoricul din sesiune sau creăm unul nou
            List<String> chatHistory = (List<String>) session.getAttribute("chatHistory");
            if (chatHistory == null) {
                chatHistory = new ArrayList<>();
            }
            // Adăugăm mesajul utilizatorului în istoric
            chatHistory.add("User: " + userMessage);

            // Recuperăm stările pentru email (dacă există)
            String pendingEmailBody = (String) session.getAttribute("pendingEmailBody");
            String pendingTarget = (String) session.getAttribute("pendingTarget");

            // --- LOGICA SPECIFICĂ (EMAILURI & BAZA DE DATE) ---

            // SCENARIUL A: Utilizatorul confirmă o acțiune anterioară
            if (pendingEmailBody != null && isConfirmation(userMessage)) {

                List<Member> recipients = getRecipients(pendingTarget);

                if (recipients.isEmpty()) {
                    botResponse = "⚠️ Din păcate, nu am găsit membri în baza de date care să corespundă criteriilor.";
                } else {
                    final String finalBody = pendingEmailBody;
                    final String currentTarget = pendingTarget;

                    new Thread(() -> {
                        for (Member m : recipients) {
                            if (m.getEmail() != null) {
                                String subiect = "expired".equals(currentTarget) ? "Te vrem înapoi! 💪" : "Noutăți Gym Management 🏋️";
                                emailService.sendEmail(m.getEmail(), subiect, finalBody);
                            }
                        }
                    }).start();
                    botResponse = "✅ Excelent. Am trimis emailul către " + recipients.size() + " membri.";
                }

                // Resetăm starea după execuție
                session.removeAttribute("pendingEmailBody");
                session.removeAttribute("pendingTarget");
            }

            // SCENARIUL B: Utilizatorul cere explicit generarea/trimiterea unui email (Trigger Words)
            else if (shouldTriggerEmailAction(userMessage)) {

                String target = userMessage.toLowerCase().contains("expirat") ? "expired" : "active";
                List<Member> recipients = getRecipients(target);

                if (recipients.isEmpty()) {
                    botResponse = "Am verificat baza de date, dar nu există membri în această categorie momentan.";
                } else {
                    // Generăm un draft cu AI
                    String contextPrompt = "Ești un manager profesionist de sală. Scrie un email scurt și persuasiv pentru clienții " +
                            (target.equals("expired") ? "cu abonament expirat (oferă reducere)" : "activi (motivare)") +
                            ". Returnează DOAR textul emailului, fără alte introduceri.";

                    String emailDraft = aiService.getAnswer(contextPrompt);

                    // Salvăm în sesiune
                    session.setAttribute("pendingEmailBody", emailDraft);
                    session.setAttribute("pendingTarget", target);

                    botResponse = "Am pregătit un draft pentru " + recipients.size() + " persoane:\n\n" +
                            "\"" + emailDraft + "\"\n\n" +
                            "Este în regulă să îl trimit acum? (Răspunde cu Da/Nu)";
                }
            }

            // --- SCENARIUL C: CONVERSAȚIE FLUIDĂ (AI CU CONTEXT) ---
            else {
                // Construim promptul cu tot istoricul
                StringBuilder promptBuilder = new StringBuilder();
                promptBuilder.append("Ești un Asistent Manager AI profesionist, politicos și eficient pentru o sală de fitness. ");
                promptBuilder.append("Nu inventa informații despre membri dacă nu ai acces la ele. ");
                promptBuilder.append("Iată discuția recentă:\n");

                // Adăugăm ultimele 4 schimburi de replici pentru context (ca să nu depășim limita de tokens)
                int start = Math.max(0, chatHistory.size() - 5);
                for (int i = start; i < chatHistory.size(); i++) {
                    promptBuilder.append(chatHistory.get(i)).append("\n");
                }

                promptBuilder.append("AI:"); // Marker pentru unde trebuie să completeze AI-ul

                // Trimitem tot contextul la OpenAI
                botResponse = aiService.getAnswer(promptBuilder.toString());
            }

            // 2. SALVARE RĂSPUNS ÎN ISTORIC
            chatHistory.add("AI: " + botResponse);

            // Limităm istoricul din sesiune ca să nu crească infinit (păstrăm ultimele 10 linii)
            if (chatHistory.size() > 10) {
                chatHistory = chatHistory.subList(chatHistory.size() - 10, chatHistory.size());
            }
            session.setAttribute("chatHistory", chatHistory);

            String timestamp = LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);
            return new ResponseEntity<>(new ChatResponseDTO(botResponse, timestamp), HttpStatus.OK);

        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // --- METODE AJUTĂTOARE PENTRU CURĂȚENIE COD ---

    private boolean isConfirmation(String msg) {
        String m = msg.toLowerCase();
        return m.contains("da") || m.contains("trimite") || m.contains("ok") || m.contains("sigur") || m.contains("bine");
    }

    private boolean shouldTriggerEmailAction(String msg) {
        String m = msg.toLowerCase();
        return (m.contains("trimite") || m.contains("mail") || m.contains("email")) &&
                (m.contains("expirat") || m.contains("activ") || m.contains("abonament"));
    }

    private List<Member> getRecipients(String target) {
        if ("expired".equals(target)) {
            return memberRepository.findByExpiryDateBefore(LocalDate.now());
        } else {
            return memberRepository.findByExpiryDateGreaterThanEqual(LocalDate.now());
        }
    }
}