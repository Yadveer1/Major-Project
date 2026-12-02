package com.campusos.config;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.cache.CacheManager;
import org.springframework.cache.support.NoOpCacheManager;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.connection.RedisConnectionFactory;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

class RedisConfigTest {
    private final ApplicationContextRunner contextRunner = new ApplicationContextRunner()
            .withUserConfiguration(RedisConfig.class)
            .withBean(RedisConnectionFactory.class, () -> mock(RedisConnectionFactory.class));

    @Test
    void defaultsToUncachedReadsWithoutRedis() {
        contextRunner.run(context -> assertThat(context.getBean(CacheManager.class))
                .isInstanceOf(NoOpCacheManager.class));
    }

    @Test
    void enablesRedisOnlyWhenConfigured() {
        contextRunner.withPropertyValues("app.cache.redis-enabled=true")
                .run(context -> assertThat(context.getBean(CacheManager.class))
                        .isInstanceOf(RedisCacheManager.class));
    }
}
