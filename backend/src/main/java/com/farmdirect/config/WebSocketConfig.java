package com.farmdirect.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.*;

/**
 * WebSocket + STOMP configuration for real-time farmer–customer chat
 * and live order status updates.
 *
 * Client connects to: ws://localhost:8080/api/ws
 * Subscribe to:       /topic/chat/{userId}
 *                     /topic/orders/{orderId}
 * Send to:            /app/chat.send
 *                     /app/order.update
 */
@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // In-memory broker for simplicity; replace with /rabbitmq in production
        registry.enableSimpleBroker("/topic", "/queue");
        registry.setApplicationDestinationPrefixes("/app");
        registry.setUserDestinationPrefix("/user");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*")
                .withSockJS();   // fallback for older browsers
    }
}
