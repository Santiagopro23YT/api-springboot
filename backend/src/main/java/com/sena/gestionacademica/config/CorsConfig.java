package com.sena.gestionacademica.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

// Modulo config: permite las peticiones del cliente web (CORS)
@Configuration
public class CorsConfig implements WebMvcConfigurer {

	// Habilita CORS en todas las rutas para los metodos que usa el cliente
	@Override
	public void addCorsMappings(CorsRegistry registry) {
		registry.addMapping("/**")
				.allowedOriginPatterns("*")
				.allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
				.allowedHeaders("*");
	}
}
