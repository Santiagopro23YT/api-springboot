package com.sena.gestionacademica.repository;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.sena.gestionacademica.model.Aprendiz;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

// Pruebas del repositorio de aprendices sobre PostgreSQL
@SpringBootTest
@Transactional
class AprendizRepositoryTest {

	@Autowired
	private AprendizRepository aprendizRepository;

	// Verifica las consultas de documento y correo unicos
	@Test
	void validarExistenciaDeDocumentoYCorreo() {
		Aprendiz guardado = aprendizRepository.saveAndFlush(crearAprendiz(
				"1023456789",
				"Laura Camila",
				"Mendoza Ríos",
				"Laura.Mendoza@Example.COM"
		));

		assertTrue(aprendizRepository.existsByDocumento("1023456789"));
		assertFalse(aprendizRepository.existsByDocumentoAndIdNot("1023456789", guardado.getId()));
		assertTrue(aprendizRepository.existsByDocumentoAndIdNot("1023456789", guardado.getId() + 999));

		assertTrue(aprendizRepository.existsByCorreoIgnoreCase("laura.mendoza@example.com"));
		assertFalse(aprendizRepository.existsByCorreoIgnoreCaseAndIdNot("LAURA.MENDOZA@EXAMPLE.COM", guardado.getId()));
		assertTrue(aprendizRepository.existsByCorreoIgnoreCaseAndIdNot("LAURA.MENDOZA@EXAMPLE.COM", guardado.getId() + 999));
	}

	// Verifica la busqueda por nombre, apellido, nombre completo, documento y sin tildes
	@Test
	void buscarPorTextoEncuentraPorNombreApellidoNombreCompletoYDocumento() {
		aprendizRepository.saveAndFlush(crearAprendiz(
				"1023456789",
				"Laura Camila",
				"Mendoza Ríos",
				"laura.mendoza@example.com"
		));
		aprendizRepository.saveAndFlush(crearAprendiz(
				"1098765432",
				"Carlos Andrés",
				"Gómez Silva",
				"carlos.gomez@example.com"
		));

		List<Aprendiz> porNombre = aprendizRepository.buscarPorTexto("laur");
		assertEquals(1, porNombre.size());
		assertEquals("1023456789", porNombre.get(0).getDocumento());

		List<Aprendiz> porApellido = aprendizRepository.buscarPorTexto("GÓMEZ");
		assertEquals(1, porApellido.size());
		assertEquals("1098765432", porApellido.get(0).getDocumento());

		List<Aprendiz> sinTildes = aprendizRepository.buscarPorTexto("gomez");
		assertEquals(1, sinTildes.size());
		assertEquals("1098765432", sinTildes.get(0).getDocumento());

		List<Aprendiz> conTildeEnBusqueda = aprendizRepository.buscarPorTexto("Mendozá");
		assertEquals(1, conTildeEnBusqueda.size());

		List<Aprendiz> porNombreCompleto = aprendizRepository.buscarPorTexto("laura camila mendoza");
		assertEquals(1, porNombreCompleto.size());
		assertEquals("1023456789", porNombreCompleto.get(0).getDocumento());

		List<Aprendiz> porDocumento = aprendizRepository.buscarPorTexto("98765");
		assertEquals(1, porDocumento.size());
		assertEquals("Carlos Andrés", porDocumento.get(0).getNombres());

		assertTrue(aprendizRepository.buscarPorTexto("texto_sin_coincidencias").isEmpty());
	}

	// Crea un aprendiz de prueba con datos ficticios
	private static Aprendiz crearAprendiz(String documento, String nombres, String apellidos, String correo) {
		Aprendiz aprendiz = new Aprendiz();
		aprendiz.setDocumento(documento);
		aprendiz.setNombres(nombres);
		aprendiz.setApellidos(apellidos);
		aprendiz.setCorreo(correo);
		aprendiz.setTelefono("3001234567");
		aprendiz.setFechaNacimiento(LocalDate.of(2002, 5, 14));
		aprendiz.setCiudad("Bogotá");
		aprendiz.setEstado("Activo");
		return aprendiz;
	}
}
