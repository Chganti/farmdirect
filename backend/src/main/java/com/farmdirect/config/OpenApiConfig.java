package com.farmdirect.config;

import io.swagger.v3.oas.models.*;
import io.swagger.v3.oas.models.info.*;
import io.swagger.v3.oas.models.security.*;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * SpringDoc OpenAPI / Swagger UI configuration.
 * Access at: http://localhost:8080/api/swagger-ui.html
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI farmDirectOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("FarmDirect API")
                        .description("Farmer-to-Customer Crop Marketplace REST API")
                        .version("v1.0.0")
                        .contact(new Contact()
                                .name("FarmDirect Team")
                                .email("api@farmdirect.app")))
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
                .components(new Components()
                        .addSecuritySchemes("bearerAuth",
                                new SecurityScheme()
                                        .name("bearerAuth")
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")));
    }
}
