package com.sadramis.habit_tracker.controller;

import com.sadramis.habit_tracker.repository.UserRepository;
import com.sadramis.habit_tracker.service.TelegramPaymentService;
import com.sadramis.habit_tracker.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/subscription")
public class SubscriptionController {

    private final TelegramPaymentService paymentService;
    private final UserService userService;
    private final UserRepository userRepository;

    public SubscriptionController(TelegramPaymentService paymentService, UserService userService, UserRepository userRepository) {
        this.paymentService = paymentService;
        this.userService = userService;
        this.userRepository = userRepository;
    }

    // 1. Вызывается с фронтенда для получения ссылки
    @GetMapping("/stars-invoice")
    public ResponseEntity<?> getStarsInvoice() {
        // Получаем email текущего пользователя из JWT токена (Spring Security)
        String email = SecurityContextHolder.getContext().getAuthentication().getName();

        Long userId = userRepository.findByEmail(email).orElseThrow().getId();

        String invoiceUrl = paymentService.createInvoiceLink(userId);
        return ResponseEntity.ok(Map.of("invoiceUrl", invoiceUrl));
    }

    // 2. Webhook от Telegram (сюда телега стучится после оплаты)
    @PostMapping("/telegram-webhook")
    public ResponseEntity<?> handleTelegramWebhook(@RequestBody Map<String, Object> update) {
        // Обработка подтверждения оплаты (pre_checkout_query)
        if (update.containsKey("pre_checkout_query")) {
            Map<String, Object> query = (Map<String, Object>) update.get("pre_checkout_query");
            String queryId = (String) query.get("id");
            // Обязательно отвечаем Telegram, что всё ок
            paymentService.answerPreCheckoutQuery(queryId);
        }

        // Обработка успешной оплаты
        if (update.containsKey("message")) {
            Map<String, Object> message = (Map<String, Object>) update.get("message");
            if (message.containsKey("successful_payment")) {
                Map<String, Object> payment = (Map<String, Object>) message.get("successful_payment");
                String payload = (String) payment.get("invoice_payload");

                if (payload.startsWith("pro_sub_")) {
                    Long userId = Long.parseLong(payload.replace("pro_sub_", ""));
                    userService.activatePro(userId); // Выдаем PRO
                    System.out.println("УСПЕХ: Пользователь " + userId + " оплатил PRO!");
                }
            }
        }
        return ResponseEntity.ok().build();
    }
}