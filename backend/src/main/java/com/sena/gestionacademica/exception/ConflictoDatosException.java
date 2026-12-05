package com.sena.gestionacademica.exception;

/**
 * Indica que los datos enviados entran en conflicto con un registro existente (HTTP 409).
 */
public class ConflictoDatosException extends RuntimeException {

	public ConflictoDatosException(String mensaje) {
		super(mensaje);
	}
}
