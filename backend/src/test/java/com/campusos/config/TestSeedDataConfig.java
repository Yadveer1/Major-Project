package com.campusos.config;

import com.campusos.user.model.Role;
import com.campusos.user.model.RoleType;
import com.campusos.user.repository.RoleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.Arrays;

@Component
@Profile("test")
@Order(1)
@RequiredArgsConstructor
public class TestSeedDataConfig implements ApplicationRunner {

    private final RoleRepository roleRepository;

    @Override
    public void run(ApplicationArguments args) {
        Arrays.stream(RoleType.values()).forEach(roleType -> {
            if (roleRepository.findByName(roleType).isEmpty()) {
                roleRepository.save(Role.builder()
                        .name(roleType)
                        .description(roleType.name() + " role for testing")
                        .build());
            }
        });
    }
}
