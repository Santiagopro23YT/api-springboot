package com.sena.gestionacademica.controller;

import com.sena.gestionacademica.exception.ConflictoDatosException;
import com.sena.gestionacademica.exception.RecursoNoEncontradoException;
import com.sena.gestionacademica.model.Aprendiz;
import com.sena.gestionacademica.repository.AprendizRepository;
import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.validation.Valid;
import jakarta.validation.Validator;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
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
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

// Modulo controller: CRUD REST de aprendices en /api/aprendices (RF2)
// y busqueda personalizada en /api/aprendices/buscar (RF4)
@RestController
@RequestMapping("/api/aprendices")
public class AprendizController {

	// Dependencias: repositorio de aprendices y validador
	private final AprendizRepository aprendizRepository;
	private final Validator validator;

	public AprendizController(AprendizRepository aprendizRepository, Validator validator) {
		this.aprendizRepository = aprendizRepository;
		this.validator = validator;
	}

	// Seccion: consultas

	// GET /api/aprendices: lista los aprendices ordenados por id
	@GetMapping
	public List<Aprendiz> listar() {
		return aprendizRepository.findAllByOrderByIdAsc();
	}

	// GET /api/aprendices/buscar: busca por nombre, apellido o documento
	// Si el texto llega vacio devuelve la lista completa
	@GetMapping("/buscar")
	public List<Aprendiz> buscar(@RequestParam(required = false) String texto) {
		if (texto == null || texto.isBlank()) {
			return aprendizRepository.findAllByOrderByIdAsc();
		}
		return aprendizRepository.buscarPorTexto(texto.trim());
	}

	// GET /api/aprendices/{id}: consulta un aprendiz o responde 404
	@GetMapping("/{id}")
	public Aprendiz obtener(@PathVariable Long id) {
		return buscarExistente(id);
	}

	// Seccion: escritura

	// POST /api/aprendices: crea un aprendiz y responde 201
	@PostMapping
	public ResponseEntity<Aprendiz> crear(@Valid @RequestBody Aprendiz aprendiz) {
		aprendiz.setId(null);
		validarDatosUnicos(aprendiz, null);
		return ResponseEntity.status(HttpStatus.CREATED).body(aprendizRepository.save(aprendiz));
	}

	// PUT /api/aprendices/{id}: reemplaza los datos de un aprendiz
	@PutMapping("/{id}")
	public Aprendiz actualizar(@PathVariable Long id, @Valid @RequestBody Aprendiz aprendiz) {
		buscarExistente(id);
		aprendiz.setId(id);
		validarDatosUnicos(aprendiz, id);
		return aprendizRepository.save(aprendiz);
	}

	// PATCH /api/aprendices/{id}: cambia solo los campos enviados
	@PatchMapping("/{id}")
	public Aprendiz actualizarParcial(@PathVariable Long id, @RequestBody Map<String, Object> cambios) {
		Aprendiz aprendiz = buscarExistente(id);
		cambios.forEach((campo, valor) -> aplicarCambio(aprendiz, campo, valor));
		validar(aprendiz);
		validarDatosUnicos(aprendiz, id);
		return aprendizRepository.save(aprendiz);
	}

	// DELETE /api/aprendices/{id}: elimina el aprendiz y lo devuelve
	@DeleteMapping("/{id}")
	public Aprendiz eliminar(@PathVariable Long id) {
		Aprendiz aprendiz = buscarExistente(id);
		aprendizRepository.delete(aprendiz);
		return aprendiz;
	}

	// Seccion: metodos de apoyo

	// Busca el aprendiz o lanza error 404
	private Aprendiz buscarExistente(Long id) {
		return aprendizRepository.findById(id)
				.orElseThrow(() -> new RecursoNoEncontradoException(
						"No se encontró el aprendiz con id " + id + "."));
	}

	// Lanza error 409 si el documento o el correo ya existen en otro aprendiz
	private void validarDatosUnicos(Aprendiz aprendiz, Long idActual) {
		String documento = aprendiz.getDocumento() == null ? "" : aprendiz.getDocumento().trim();
		String correo = aprendiz.getCorreo() == null ? "" : aprendiz.getCorreo().trim();

		boolean documentoDuplicado = idActual == null
				? aprendizRepository.existsByDocumento(documento)
				: aprendizRepository.existsByDocumentoAndIdNot(documento, idActual);
		if (documentoDuplicado) {
			throw new ConflictoDatosException("Ya existe un aprendiz con este número de documento.");
		}

		boolean correoDuplicado = idActual == null
				? aprendizRepository.existsByCorreoIgnoreCase(correo)
				: aprendizRepository.existsByCorreoIgnoreCaseAndIdNot(correo, idActual);
		if (correoDuplicado) {
			throw new ConflictoDatosException("Ya existe un aprendiz con este correo electrónico.");
		}
	}

	// Revisa las validaciones del modelo y lanza error 400 si fallan
	private void validar(Aprendiz aprendiz) {
		Set<ConstraintViolation<Aprendiz>> errores = validator.validate(aprendiz);
		if (!errores.isEmpty()) {
			throw new ConstraintViolationException(errores);
		}
	}

	// Aplica al aprendiz un campo recibido en PATCH
	private static void aplicarCambio(Aprendiz aprendiz, String campo, Object valor) {
		switch (campo) {
			case "id" -> { }
			case "documento" -> aprendiz.setDocumento(texto(valor));
			case "nombres" -> aprendiz.setNombres(texto(valor));
			case "apellidos" -> aprendiz.setApellidos(texto(valor));
			case "correo" -> aprendiz.setCorreo(texto(valor));
			case "telefono" -> aprendiz.setTelefono(texto(valor));
			case "fechaNacimiento" -> aprendiz.setFechaNacimiento(fecha(valor));
			case "ciudad" -> aprendiz.setCiudad(texto(valor));
			case "estado" -> aprendiz.setEstado(texto(valor));
			default -> throw new IllegalArgumentException("El campo '" + campo + "' no existe en aprendices.");
		}
	}

	// Convierte el valor recibido a texto
	private static String texto(Object valor) {
		return valor == null ? null : String.valueOf(valor);
	}

	// Convierte el valor recibido a fecha con formato AAAA-MM-DD
	private static LocalDate fecha(Object valor) {
		if (valor == null || valor.toString().isBlank()) {
			return null;
		}
		try {
			return LocalDate.parse(valor.toString());
		} catch (DateTimeParseException ex) {
			throw new IllegalArgumentException("La fecha de nacimiento debe tener el formato AAAA-MM-DD.");
		}
	}
}
