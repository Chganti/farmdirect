package com.farmdirect;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaAuditing;
import org.springframework.scheduling.annotation.EnableAsync;

/**
 * FarmDirect Application Entry Point
 * Farmer-to-Customer Crop Marketplace
 */
@SpringBootApplication
@EnableJpaAuditing
@EnableAsync
public class FarmDirectApplication {

    public static void main(String[] args) {
        SpringApplication.run(FarmDirectApplication.class, args);
    }
}
