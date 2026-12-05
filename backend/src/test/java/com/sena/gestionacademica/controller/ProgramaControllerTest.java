package com.sena.gestionacademica.controller;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.sena.gestionacademica.model.Programa;
import com.sena.gestionacademica.repository.ProgramaRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.context.WebApplicationContext;

// Pruebas del controlador de programas con MockMvc sobre PostgreSQL
// Cada prueba se deshace al terminar gracias a @Transactional
@SpringBootTest
@Transactional
class ProgramaControllerTest {

	@Autowired
	private WebApplicationContext context;

	@Autowired
	private ProgramaRepository programaRepository;

	private MockMvc mockMvc;

	// Prepara MockMvc antes de cada prueba
	@BeforeEach
	void configurarMockMvc() {
		mockMvc = MockMvcBuilders.webAppContextSetup(context).build();
	}

	// Flujo completo: crear, listar, consultar, actualizar, cambiar estado y eliminar
	@Test
	void crearListarActualizarParchearYEliminarPrograma() throws Exception {
		String nuevoJson = """
				{
				  "nombre": "Análisis y Desarrollo de Software",
				  "codigo": "adso-701",
				  "nivel": "Tecnólogo",
				  "duracion": 27,
				  "estado": "Activo"
				}
				""";

		mockMvc.perform(post("/api/programas")
						.contentType(MediaType.APPLICATION_JSON)
						.content(nuevoJson))
				.andExpect(status().isCreated())
				.andExpect(jsonPath("$.id").isNumber())
				.andExpect(jsonPath("$.codigo", is("ADSO-701")))
				.andExpect(jsonPath("$.estado", is("Activo")));

		Programa guardado = programaRepository.findAllByOrderByIdAsc().stream()
				.filter(p -> "ADSO-701".equals(p.getCodigo()))
				.findFirst()
				.orElseThrow();

		mockMvc.perform(get("/api/programas"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[*].codigo", hasItem("ADSO-701")));

		mockMvc.perform(get("/api/programas/{id}", guardado.getId()))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.nombre", is("Análisis y Desarrollo de Software")));

		String actualizacionJson = """
				{
				  "nombre": "Desarrollo de Software Avanzado",
				  "codigo": "ADSO-701",
				  "nivel": "Tecnólogo",
				  "duracion": 24,
				  "estado": "Activo"
				}
				""";

		mockMvc.perform(put("/api/programas/{id}", guardado.getId())
						.contentType(MediaType.APPLICATION_JSON)
						.content(actualizacionJson))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.nombre", is("Desarrollo de Software Avanzado")))
				.andExpect(jsonPath("$.duracion", is(24)));

		mockMvc.perform(patch("/api/programas/{id}", guardado.getId())
						.contentType(MediaType.APPLICATION_JSON)
						.content("{\"estado\": \"Inactivo\"}"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.estado", is("Inactivo")));

		mockMvc.perform(delete("/api/programas/{id}", guardado.getId()))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$.id", is(guardado.getId().intValue())));

		mockMvc.perform(get("/api/programas"))
				.andExpect(status().isOk())
				.andExpect(jsonPath("$[*].codigo", not(hasItem("ADSO-701"))));
	}

	// Errores: 409 por codigo duplicado, 400 por datos invalidos y 404 por id inexistente
	@Test
	void rechazarCodigoDuplicadoYDatosInvalidosYNoEncontrado() throws Exception {
		Programa existente = new Programa();
		existente.setNombre("Redes de Datos");
		existente.setCodigo("RED-702");
		existente.setNivel("Técnico");
		existente.setDuracion(12);
		programaRepository.saveAndFlush(existente);

		String duplicadoJson = """
				{
				  "nombre": "Otro Programa",
				  "codigo": "red-702",
				  "nivel": "Técnico",
				  "duracion": 12
				}
				""";

		mockMvc.perform(post("/api/programas")
						.contentType(MediaType.APPLICATION_JSON)
						.content(duplicadoJson))
				.andExpect(status().isConflict());

		String invalidoJson = """
				{
				  "nombre": "AB",
				  "codigo": "x",
				  "nivel": "Doctorado",
				  "duracion": 90
				}
				""";

		mockMvc.perform(post("/api/programas")
						.contentType(MediaType.APPLICATION_JSON)
						.content(invalidoJson))
				.andExpect(status().isBadRequest());

		mockMvc.perform(get("/api/programas/{id}", 9999999L))
				.andExpect(status().isNotFound());
	}
}
