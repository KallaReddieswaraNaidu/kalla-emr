package com.smartemr;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Contact;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@OpenAPIDefinition(
        info = @Info(
                title = "SmartEMR Hospital Management API",
                version = "1.0.0",
                description = "REST API for SmartEMR Hospital Management Platform with NDHM Integration",
                contact = @Contact(name = "SmartEMR Team", email = "support@smartemr.com")
        )
)
public class SmartEmrApplication {

    public static void main(String[] args) {
        SpringApplication.run(SmartEmrApplication.class, args);
    }
}
