package com.sena.gestionacademica.exception;

import jakarta.validation.ConstraintViolationException;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

/**
 * Traduce las excepciones de la API a respuestas JSON con códigos HTTP estándar.
 * El campo {@code error} contiene un mensaje claro para mostrar en el cliente web.
 */
@RestControllerAdvice
public class ManejadorErrores {

	private static final Logger log = LoggerFactory.getLogger(ManejadorErrores.class);

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<Map<String, Object>> validacion(MethodArgumentNotValidException ex) {
		Map<String, String> detalles = new LinkedHashMap<>();
		ex.getBindingResult().getFieldErrors()
				.forEach(e -> detalles.putIfAbsent(e.getField(), e.getDefaultMessage()));
		return respuesta(HttpStatus.BAD_REQUEST, primerMensaje(detalles), detalles);
	}

	@ExceptionHandler(ConstraintViolationException.class)
	public ResponseEntity<Map<String, Object>> restricciones(ConstraintViolationException ex) {
		Map<String, String> detalles = new LinkedHashMap<>();
		ex.getConstraintViolations()
				.forEach(v -> detalles.putIfAbsent(v.getPropertyPath().toString(), v.getMessage()));
		return respuesta(HttpStatus.BAD_REQUEST, primerMensaje(detalles), detalles);
	}

	@ExceptionHandler({
			HttpMessageNotReadableException.class,
			MethodArgumentTypeMismatchException.class,
			MissingServletRequestParameterException.class,
			IllegalArgumentException.class
	})
	public ResponseEntity<Map<String, Object>> solicitudInvalida(Exception ex) {
		String mensaje = ex instanceof IllegalArgumentException
				? ex.getMessage()
				: "La solicitud contiene datos con formato inválido.";
		return respuesta(HttpStatus.BAD_REQUEST, mensaje, null);
	}

	@ExceptionHandler(RecursoNoEncontradoException.class)
	public ResponseEntity<Map<String, Object>> noEncontrado(RecursoNoEncontradoException ex) {
		return respuesta(HttpStatus.NOT_FOUND, ex.getMessage(), null);
	}

	@ExceptionHandler(NoResourceFoundException.class)
	public ResponseEntity<Map<String, Object>> rutaInexistente(NoResourceFoundException ex) {
		return respuesta(HttpStatus.NOT_FOUND, "La ruta solicitada no existe.", null);
	}

	@ExceptionHandler(HttpRequestMethodNotSupportedException.class)
	public ResponseEntity<Map<String, Object>> metodoNoPermitido(HttpRequestMethodNotSupportedException ex) {
		return respuesta(HttpStatus.METHOD_NOT_ALLOWED, "El método HTTP no está permitido en esta ruta.", null);
	}

	@ExceptionHandler(ConflictoDatosException.class)
	public ResponseEntity<Map<String, Object>> conflicto(ConflictoDatosException ex) {
		return respuesta(HttpStatus.CONFLICT, ex.getMessage(), null);
	}

	@ExceptionHandler(DataIntegrityViolationException.class)
	public ResponseEntity<Map<String, Object>> integridad(DataIntegrityViolationException ex) {
		return respuesta(HttpStatus.CONFLICT, "Los datos entran en conflicto con un registro existente.", null);
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<Map<String, Object>> errorInterno(Exception ex) {
		log.error("Error no controlado en la API", ex);
		return respuesta(HttpStatus.INTERNAL_SERVER_ERROR, "Ocurrió un error interno en el servidor.", null);
	}

	private static String primerMensaje(Map<String, String> detalles) {
		return detalles.values().stream().findFirst().orElse("La solicitud contiene datos inválidos.");
	}

	private static ResponseEntity<Map<String, Object>> respuesta(
			HttpStatus estado, String mensaje, Map<String, String> detalles) {
		Map<String, Object> cuerpo = new LinkedHashMap<>();
		cuerpo.put("status", estado.value());
		cuerpo.put("error", mensaje);
		if (detalles != null && !detalles.isEmpty()) {
			cuerpo.put("detalles", detalles);
		}
		cuerpo.put("timestamp", Instant.now().toString());
		return ResponseEntity.status(estado).body(cuerpo);
	}
}
