package com.sena.gestionacademica.exception;

// Modulo exception: error para datos duplicados (HTTP 409)
public class ConflictoDatosException extends RuntimeException {

	public ConflictoDatosException(String mensaje) {
		super(mensaje);
	}
}
