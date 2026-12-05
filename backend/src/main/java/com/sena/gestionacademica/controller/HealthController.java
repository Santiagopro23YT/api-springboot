package com.sena.gestionacademica.controller;

import java.time.Instant;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

// Modulo controller: verificacion de estado del servidor (RF1)
@RestController
public class HealthController {

	// GET /health: responde 200 con el estado del servicio
	@GetMapping("/health")
	public ResponseEntity<Map<String, Object>> health() {
		return ResponseEntity.ok(Map.of(
				"status", "UP",
				"service", "gestion-academica",
				"timestamp", Instant.now().toString()
		));
	}
}
