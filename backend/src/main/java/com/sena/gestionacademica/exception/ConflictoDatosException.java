package com.sena.gestionacademica.exception;

// - Modulo exception: conflicto de datos
public class ConflictoDatosException extends RuntimeException {

	public ConflictoDatosException(String mensaje) {
		super(mensaje);
	}
}
