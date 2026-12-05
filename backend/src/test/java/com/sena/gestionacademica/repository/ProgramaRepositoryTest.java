package com.sena.gestionacademica.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.sena.gestionacademica.model.Programa;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

// Pruebas del repositorio de programas sobre PostgreSQL
@SpringBootTest
@Transactional
class ProgramaRepositoryTest {

	@Autowired
	private ProgramaRepository programaRepository;

	// Verifica que guarda, normaliza el codigo y lista ordenado por id
	@Test
	void guardarYListarOrdenadoPorId() {
		Programa primero = crearPrograma("Análisis y Desarrollo de Software", "adso-901", "Tecnólogo", 27);
		Programa segundo = crearPrograma("Sistemas Teleinformáticos", "sist-902", "Técnico", 15);

		Programa guardadoPrimero = programaRepository.saveAndFlush(primero);
		Programa guardadoSegundo = programaRepository.saveAndFlush(segundo);

		assertEquals("ADSO-901", guardadoPrimero.getCodigo());
		List<Programa> listado = programaRepository.findAllByOrderByIdAsc();
		assertTrue(listado.size() >= 2);
		int idxPrimero = listado.indexOf(guardadoPrimero);
		int idxSegundo = listado.indexOf(guardadoSegundo);
		assertTrue(idxPrimero >= 0 && idxSegundo > idxPrimero);
	}

	// Verifica la consulta de codigo unico excluyendo el registro actual
	@Test
	void validarExistenciaPorCodigoExcluyendoIdActual() {
		Programa guardado = programaRepository.saveAndFlush(
				crearPrograma("Desarrollo Web", "web-903", "Curso Corto", 4)
		);

		assertTrue(programaRepository.existsByCodigoIgnoreCase("web-903"));
		assertFalse(programaRepository.existsByCodigoIgnoreCaseAndIdNot("WEB-903", guardado.getId()));
		assertTrue(programaRepository.existsByCodigoIgnoreCaseAndIdNot("WEB-903", guardado.getId() + 999));
	}

	// Crea un programa de prueba con datos ficticios
	private static Programa crearPrograma(String nombre, String codigo, String nivel, int duracion) {
		Programa programa = new Programa();
		programa.setNombre(nombre);
		programa.setCodigo(codigo);
		programa.setNivel(nivel);
		programa.setDuracion(duracion);
		programa.setEstado("Activo");
		return programa;
	}
}
