package com.sena.gestionacademica.exception;

// Modulo exception: error para registros que no existen (HTTP 404)
public class RecursoNoEncontradoException extends RuntimeException {

	public RecursoNoEncontradoException(String mensaje) {
		super(mensaje);
	}
}
