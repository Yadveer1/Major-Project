package com.campusos.security;

import com.campusos.config.WebSocketConfig;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.messaging.Message;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.userdetails.User;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class WebSocketSecurityTest {
    private final JwtTokenProvider tokens = mock(JwtTokenProvider.class);
    private final CustomUserDetailsService users = mock(CustomUserDetailsService.class);
    private ChannelInterceptor interceptor;

    @BeforeEach
    void setUp() {
        ChannelRegistration registration = mock(ChannelRegistration.class);
        new WebSocketConfig(tokens, users).configureClientInboundChannel(registration);
        var captured = org.mockito.ArgumentCaptor.forClass(ChannelInterceptor.class);
        verify(registration).interceptors(captured.capture());
        interceptor = captured.getValue();
    }

    @Test
    void authenticatesConnectionsAndRejectsInvalidTokens() {
        when(tokens.validateToken("valid")).thenReturn(true);
        when(tokens.getUserIdFromToken("valid")).thenReturn(1L);
        when(users.loadUserById(1L)).thenReturn(User.withUsername("student@example.com").password("x").roles("STUDENT").build());
        StompHeaderAccessor valid = StompHeaderAccessor.create(StompCommand.CONNECT);
        valid.setNativeHeader("Authorization", "Bearer valid");
        valid.setLeaveMutable(true);
        interceptor.preSend(MessageBuilder.createMessage(new byte[0], valid.getMessageHeaders()), null);
        assertEquals("student@example.com", valid.getUser().getName());

        StompHeaderAccessor invalid = StompHeaderAccessor.create(StompCommand.CONNECT);
        invalid.setLeaveMutable(true);
        Message<byte[]> message = MessageBuilder.createMessage(new byte[0], invalid.getMessageHeaders());
        assertThrows(AccessDeniedException.class, () -> interceptor.preSend(message, null));
    }

    @Test
    void rejectsUnauthorizedSubscriptions() {
        StompHeaderAccessor headers = StompHeaderAccessor.create(StompCommand.SUBSCRIBE);
        headers.setDestination("/topic/notifications");
        headers.setLeaveMutable(true);
        Message<byte[]> message = MessageBuilder.createMessage(new byte[0], headers.getMessageHeaders());
        assertThrows(AccessDeniedException.class, () -> interceptor.preSend(message, null));
    }
}
