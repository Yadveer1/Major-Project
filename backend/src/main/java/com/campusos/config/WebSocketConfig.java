package com.campusos.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;
import com.campusos.security.JwtTokenProvider;
import com.campusos.security.CustomUserDetailsService;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.access.AccessDeniedException;

@Configuration
@EnableWebSocketMessageBroker
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final JwtTokenProvider tokenProvider;
    private final CustomUserDetailsService userDetailsService;

    @Value("${app.cors.allowed-origins}")
    private String allowedOrigins;

    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new ChannelInterceptor() {
            @Override
            public Message<?> preSend(Message<?> message, MessageChannel channel) {
                StompHeaderAccessor headers = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);
                if (headers == null) return message;
                if (StompCommand.CONNECT.equals(headers.getCommand())) {
                    String authorization = headers.getFirstNativeHeader("Authorization");
                    if (authorization == null || !authorization.startsWith("Bearer ") ||
                            !tokenProvider.validateToken(authorization.substring(7))) {
                        throw new AccessDeniedException("A valid access token is required");
                    }
                    UserDetails user = userDetailsService.loadUserById(tokenProvider.getUserIdFromToken(authorization.substring(7)));
                    if (!user.isEnabled() || !user.isAccountNonLocked()) throw new AccessDeniedException("Account is unavailable");
                    headers.setUser(new UsernamePasswordAuthenticationToken(user, null, user.getAuthorities()));
                } else if (StompCommand.SUBSCRIBE.equals(headers.getCommand())) {
                    if (headers.getUser() == null || !"/user/queue/notifications".equals(headers.getDestination())) {
                        throw new AccessDeniedException("Subscription is not permitted");
                    }
                } else if (StompCommand.SEND.equals(headers.getCommand())) {
                    throw new AccessDeniedException("Client messages are not supported");
                }
                return message;
            }
        });
    }

    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        // Enable in-memory broker for broadcast (/topic) and user-targeted (/queue) messages
        registry.enableSimpleBroker("/topic", "/queue");
        // Prefix for client-to-server messages
        registry.setApplicationDestinationPrefixes("/app");
        // Prefix for user-specific destinations (e.g., /user/queue/notifications)
        registry.setUserDestinationPrefix("/user");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        String[] origins = java.util.Arrays.stream(allowedOrigins.split(","))
                .map(String::trim).toArray(String[]::new);
        registry.addEndpoint("/ws")
                .setAllowedOrigins(origins);

        registry.addEndpoint("/ws")
                .setAllowedOrigins(origins)
                .withSockJS();
    }
}
