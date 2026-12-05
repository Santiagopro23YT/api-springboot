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

// Modulo exception: convierte los errores de la API en respuestas JSON
// con codigo HTTP estandar y un mensaje claro en el campo error (RNF4)
@RestControllerAdvice
public class ManejadorErrores {

	// Registro de errores internos en la consola
	private static final Logger log = LoggerFactory.getLogger(ManejadorErrores.class);

	// 400: datos invalidos en el cuerpo de POST o PUT
	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<Map<String, Object>> validacion(MethodArgumentNotValidException ex) {
		Map<String, String> detalles = new LinkedHashMap<>();
		ex.getBindingResult().getFieldErrors()
				.forEach(e -> detalles.putIfAbsent(e.getField(), e.getDefaultMessage()));
		return respuesta(HttpStatus.BAD_REQUEST, primerMensaje(detalles), detalles);
	}

	// 400: datos invalidos en un PATCH
	@ExceptionHandler(ConstraintViolationException.class)
	public ResponseEntity<Map<String, Object>> restricciones(ConstraintViolationException ex) {
		Map<String, String> detalles = new LinkedHashMap<>();
		ex.getConstraintViolations()
				.forEach(v -> detalles.putIfAbsent(v.getPropertyPath().toString(), v.getMessage()));
		return respuesta(HttpStatus.BAD_REQUEST, primerMensaje(detalles), detalles);
	}

	// 400: JSON mal formado, parametros faltantes o con tipo incorrecto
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

	// 404: registro inexistente
	@ExceptionHandler(RecursoNoEncontradoException.class)
	public ResponseEntity<Map<String, Object>> noEncontrado(RecursoNoEncontradoException ex) {
		return respuesta(HttpStatus.NOT_FOUND, ex.getMessage(), null);
	}

	// 404: ruta inexistente
	@ExceptionHandler(NoResourceFoundException.class)
	public ResponseEntity<Map<String, Object>> rutaInexistente(NoResourceFoundException ex) {
		return respuesta(HttpStatus.NOT_FOUND, "La ruta solicitada no existe.", null);
	}

	// 405: metodo HTTP no permitido en la ruta
	@ExceptionHandler(HttpRequestMethodNotSupportedException.class)
	public ResponseEntity<Map<String, Object>> metodoNoPermitido(HttpRequestMethodNotSupportedException ex) {
		return respuesta(HttpStatus.METHOD_NOT_ALLOWED, "El método HTTP no está permitido en esta ruta.", null);
	}

	// 409: documento, correo o codigo duplicado
	@ExceptionHandler(ConflictoDatosException.class)
	public ResponseEntity<Map<String, Object>> conflicto(ConflictoDatosException ex) {
		return respuesta(HttpStatus.CONFLICT, ex.getMessage(), null);
	}

	// 409: restriccion unica violada en la base de datos
	@ExceptionHandler(DataIntegrityViolationException.class)
	public ResponseEntity<Map<String, Object>> integridad(DataIntegrityViolationException ex) {
		return respuesta(HttpStatus.CONFLICT, "Los datos entran en conflicto con un registro existente.", null);
	}

	// 500: cualquier otro error, se registra en el log
	@ExceptionHandler(Exception.class)
	public ResponseEntity<Map<String, Object>> errorInterno(Exception ex) {
		log.error("Error no controlado en la API", ex);
		return respuesta(HttpStatus.INTERNAL_SERVER_ERROR, "Ocurrió un error interno en el servidor.", null);
	}

	// Devuelve el primer mensaje de error de los detalles
	private static String primerMensaje(Map<String, String> detalles) {
		return detalles.values().stream().findFirst().orElse("La solicitud contiene datos inválidos.");
	}

	// Arma el cuerpo JSON de la respuesta de error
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
