package com.sadramis.habit_tracker.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;
import java.util.*;

@Service
public class TelegramPaymentService {

    @Value("${telegram.bot.token}")
    private String botToken;

    private final RestTemplate restTemplate = new RestTemplate();

    public String createInvoiceLink(Long userId) {
        String url = "https://api.telegram.org/bot" + botToken + "/createInvoiceLink";

        Map<String, Object> payload = new HashMap<>();
        payload.put("title", "PRO Подписка Habit Tracker");
        payload.put("description", "Доступ ко всем функциям без ограничений.");
        payload.put("payload", "pro_sub_" + userId); // Сюда зашиваем ID юзера
        payload.put("currency", "XTR"); // XTR - это Telegram Stars
        // 100 Stars - примерно 2-3 доллара, можете изменить сумму
        payload.put("prices", List.of(Map.of("label", "PRO навсегда", "amount", 100)));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> request = new HttpEntity<>(payload, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);
            Map<String, Object> body = response.getBody();
            if (body != null && (Boolean) body.get("ok")) {
                return (String) body.get("result");
            }
        } catch (Exception e) {
            throw new RuntimeException("Ошибка Telegram API: " + e.getMessage());
        }
        throw new RuntimeException("Не удалось создать ссылку на оплату");
    }

    public void answerPreCheckoutQuery(String preCheckoutQueryId) {
        String url = "https://api.telegram.org/bot" + botToken + "/answerPreCheckoutQuery";

        Map<String, Object> payload = new HashMap<>();
        payload.put("pre_checkout_query_id", preCheckoutQueryId);
        payload.put("ok", true); // Подтверждаем готовность принять платеж

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> request = new HttpEntity<>(payload, headers);

        try {
            restTemplate.postForEntity(url, request, String.class);
        } catch (Exception e) {
            System.err.println("Ошибка при подтверждении pre_checkout: " + e.getMessage());
        }
    }
}