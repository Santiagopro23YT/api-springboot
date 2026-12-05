package com.sena.gestionacademica.controller;

import com.sena.gestionacademica.exception.ConflictoDatosException;
import com.sena.gestionacademica.exception.RecursoNoEncontradoException;
import com.sena.gestionacademica.model.Programa;
import com.sena.gestionacademica.repository.ProgramaRepository;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Valid;
import jakarta.validation.Validator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Expone el CRUD REST de programas de formación en {@code /api/programas}.
 */
@RestController
@RequestMapping("/api/programas")
public class ProgramaController {

	private final ProgramaRepository programaRepository;
	private final Validator validator;

	public ProgramaController(ProgramaRepository programaRepository, Validator validator) {
		this.programaRepository = programaRepository;
		this.validator = validator;
	}

	@GetMapping
	public List<Programa> listar() {
		return programaRepository.findAllByOrderByIdAsc();
	}

	@GetMapping("/{id}")
	public Programa obtener(@PathVariable Long id) {
		return buscarExistente(id);
	}

	@PostMapping
	public ResponseEntity<Programa> crear(@Valid @RequestBody Programa programa) {
		programa.setId(null);
		validarCodigoUnico(programa.getCodigo(), null);
		return ResponseEntity.status(HttpStatus.CREATED).body(programaRepository.save(programa));
	}

	@PutMapping("/{id}")
	public Programa actualizar(@PathVariable Long id, @Valid @RequestBody Programa programa) {
		buscarExistente(id);
		programa.setId(id);
		validarCodigoUnico(programa.getCodigo(), id);
		return programaRepository.save(programa);
	}

	@PatchMapping("/{id}")
	public Programa actualizarParcial(@PathVariable Long id, @RequestBody Map<String, Object> cambios) {
		Programa programa = buscarExistente(id);
		cambios.forEach((campo, valor) -> aplicarCambio(programa, campo, valor));
		validar(programa);
		if (cambios.containsKey("codigo")) {
			validarCodigoUnico(programa.getCodigo(), id);
		}
		return programaRepository.save(programa);
	}

	@DeleteMapping("/{id}")
	public Programa eliminar(@PathVariable Long id) {
		Programa programa = buscarExistente(id);
		programaRepository.delete(programa);
		return programa;
	}

	private Programa buscarExistente(Long id) {
		return programaRepository.findById(id)
				.orElseThrow(() -> new RecursoNoEncontradoException(
						"No se encontró el programa con id " + id + "."));
	}

	private void validarCodigoUnico(String codigo, Long idActual) {
		String limpio = codigo == null ? "" : codigo.trim();
		boolean duplicado = idActual == null
				? programaRepository.existsByCodigoIgnoreCase(limpio)
				: programaRepository.existsByCodigoIgnoreCaseAndIdNot(limpio, idActual);
		if (duplicado) {
			throw new ConflictoDatosException("Ya existe un programa con este código.");
		}
	}

	private void validar(Programa programa) {
		Set<ConstraintViolation<Programa>> errores = validator.validate(programa);
		if (!errores.isEmpty()) {
			throw new ConstraintViolationException(errores);
		}
	}

	private static void aplicarCambio(Programa programa, String campo, Object valor) {
		switch (campo) {
			case "id" -> { }
			case "nombre" -> programa.setNombre(texto(valor));
			case "codigo" -> programa.setCodigo(texto(valor));
			case "nivel" -> programa.setNivel(texto(valor));
			case "duracion" -> programa.setDuracion(entero(valor));
			case "estado" -> programa.setEstado(texto(valor));
			default -> throw new IllegalArgumentException("El campo '" + campo + "' no existe en programas.");
		}
	}

	private static String texto(Object valor) {
		return valor == null ? null : String.valueOf(valor);
	}

	private static Integer entero(Object valor) {
		if (valor == null || (valor instanceof String s && s.isBlank())) {
			return null;
		}
		try {
			double numero = valor instanceof Number n ? n.doubleValue() : Double.parseDouble(valor.toString());
			if (numero != Math.rint(numero)) {
				throw new NumberFormatException();
			}
			return (int) numero;
		} catch (NumberFormatException ex) {
			throw new IllegalArgumentException("La duración debe ser un número entero de meses.");
		}
	}
}
