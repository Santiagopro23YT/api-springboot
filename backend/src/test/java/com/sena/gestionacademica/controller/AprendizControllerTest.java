package com.sena.gestionacademica.controller;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.sena.gestionacademica.model.Aprendiz;
import com.sena.gestionacademica.repository.AprendizRepository;
import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

// Pruebas del controlador de aprendices con MockMvc sobre PostgreSQL
// Cada prueba se deshace al terminar gracias a @Transactional
@SpringBootTest
@Transactional
class AprendizControllerTest {

	@Autowired
	private WebApplicationContext context;

	@Autowired
	private AprendizRepository aprendizRepository;

	private MockMvc mockMvc;

	// Prepara MockMvc antes de cada prueba
	@BeforeEach
	void configurarMockMvc() {
		mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
	}

	// Flujo completo: crear, listar, buscar, actualizar, cambiar estado y eliminar
	@Test
	void crudCompletoYBusquedaPersonalizadaDeAprendiz() throws Exception {
		String nuevoJson = """
				{
				  "documento": "1055123456",
				  "nombres": "Sofía Elena",
				  "apellidos": "Rojas Martínez",
				  "correo": "Sofia.Rojas@Example.COM",
				  "telefono": "3104567890",
				  "fechaNacimiento": "2003-08-21",
				  "ciudad": "Medellín",
				  "estado": "Activo"
				}
				""";

		mockMvc.perform(post("/api/aprendices")
						.contentType(MediaType.APPLICATION_JSON)
						.content(nuevoJson))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.id").isNumber())
				.andExpect(jsonPath("$.correo", is("sofia.rojas@example.com")))
				.andExpect(jsonPath("$.estado", is("Activo")));

		Aprendiz guardado = aprendizRepository.findAllByOrderByIdAsc().stream()
				.filter(a -> "1055123456".equals(a.getDocumento()))
				.findFirst()
				.orElseThrow();

		mockMvc.perform(get("/api/aprendices"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[*].documento", hasItem("1055123456")));

		mockMvc.perform(get("/api/aprendices/buscar").param("texto", "rojas"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$", hasSize(1)))
				.andExpect(jsonPath("$[0].documento", is("1055123456")));

		mockMvc.perform(get("/api/aprendices/buscar").param("texto", "123456"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[0].nombres", is("Sofía Elena")));

		String actualizacionJson = """
				{
				  "documento": "1055123456",
				  "nombres": "Sofía Elena",
				  "apellidos": "Rojas Quintero",
				  "correo": "sofia.rojas@example.com",
				  "telefono": "3104567890",
				  "fechaNacimiento": "2003-08-21",
				  "ciudad": "Cali",
				  "estado": "Activo"
				}
				""";

		mockMvc.perform(put("/api/aprendices/{id}", guardado.getId())
						.contentType(MediaType.APPLICATION_JSON)
						.content(actualizacionJson))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.apellidos", is("Rojas Quintero")))
				.andExpect(jsonPath("$.ciudad", is("Cali")));

		mockMvc.perform(patch("/api/aprendices/{id}", guardado.getId())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"estado\": \"Inactivo\"}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.estado", is("Inactivo")));

		mockMvc.perform(delete("/api/aprendices/{id}", guardado.getId()))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.id", is(guardado.getId().intValue())));

		mockMvc.perform(get("/api/aprendices"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[*].documento", not(hasItem("1055123456"))));
	}

	// Errores: 409 por duplicados, 400 por datos invalidos y 404 por id inexistente
	@Test
	void rechazarDuplicadosErroresDeValidacionYNoEncontrado() throws Exception {
		Aprendiz existente = new Aprendiz();
		existente.setDocumento("1044987654");
		existente.setNombres("Mateo");
		existente.setApellidos("Pardo");
		existente.setCorreo("mateo.pardo@example.com");
		existente.setFechaNacimiento(LocalDate.of(2001, 2, 10));
		aprendizRepository.saveAndFlush(existente);

		String documentoDuplicado = """
				{
				  "documento": "1044987654",
				  "nombres": "Otro",
				  "apellidos": "Nombre",
				  "correo": "otro@example.com"
				}
				""";

		mockMvc.perform(post("/api/aprendices")
						.contentType(MediaType.APPLICATION_JSON)
						.content(documentoDuplicado))
				.andExpect(status().isConflict());

		String correoDuplicado = """
				{
				  "documento": "1044987999",
				  "nombres": "Otro",
				  "apellidos": "Nombre",
				  "correo": "MATEO.PARDO@EXAMPLE.COM"
				}
				""";

		mockMvc.perform(post("/api/aprendices")
						.contentType(MediaType.APPLICATION_JSON)
						.content(correoDuplicado))
				.andExpect(status().isConflict());

		String invalidoJson = """
				{
				  "documento": "00000",
				  "nombres": "A",
				  "apellidos": "B",
				  "correo": "no-es-correo"
				}
				""";

		mockMvc.perform(post("/api/aprendices")
						.contentType(MediaType.APPLICATION_JSON)
						.content(invalidoJson))
				.andExpect(status().isBadRequest());

		mockMvc.perform(get("/api/aprendices/{id}", 9999999L))
				.andExpect(status().isNotFound());
	}
}
