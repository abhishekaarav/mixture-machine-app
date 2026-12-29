package com.mixturemachine.app.config;

import org.springframework.context.annotation.*;
import org.springframework.boot.autoconfigure.mongo.MongoClientSettingsBuilderCustomizer;
import java.util.concurrent.TimeUnit;

@Configuration
public class MongoConfig {
    @Bean
    MongoClientSettingsBuilderCustomizer timeouts() {
        return builder -> builder.applyToClusterSettings(
            settings -> settings.serverSelectionTimeout(10, TimeUnit.SECONDS));
    }
}
