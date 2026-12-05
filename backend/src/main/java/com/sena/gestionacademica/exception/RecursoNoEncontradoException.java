package com.sena.gestionacademica.exception;

/**
 * Indica que el registro solicitado no existe (HTTP 404).
 */
public class RecursoNoEncontradoException extends RuntimeException {

	public RecursoNoEncontradoException(String mensaje) {
		super(mensaje);
	}
}
