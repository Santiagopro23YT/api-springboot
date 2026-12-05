package com.sena.gestionacademica.repository;

import com.sena.gestionacademica.model.Aprendiz;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

// Modulo repository: acceso a la tabla aprendices con Spring Data JPA
public interface AprendizRepository extends JpaRepository<Aprendiz, Long> {

	// Lista los aprendices ordenados por id
	List<Aprendiz> findAllByOrderByIdAsc();

	// Consultas para validar que documento y correo sean unicos
	boolean existsByDocumento(String documento);

	boolean existsByDocumentoAndIdNot(String documento, Long id);

	boolean existsByCorreoIgnoreCase(String correo);

	boolean existsByCorreoIgnoreCaseAndIdNot(String correo, Long id);

	// Consulta personalizada con @Query (RF4): busca por nombre, apellido,
	// nombre completo o documento sin distinguir mayusculas ni tildes
	// usando SQL nativo de PostgreSQL
	@Query(value = """
			SELECT * FROM aprendices a
			WHERE TRANSLATE(LOWER(a.nombres), 'áéíóúüñ', 'aeiouun')
			      LIKE '%' || TRANSLATE(LOWER(:texto), 'áéíóúüñ', 'aeiouun') || '%'
			   OR TRANSLATE(LOWER(a.apellidos), 'áéíóúüñ', 'aeiouun')
			      LIKE '%' || TRANSLATE(LOWER(:texto), 'áéíóúüñ', 'aeiouun') || '%'
			   OR TRANSLATE(LOWER(a.nombres || ' ' || a.apellidos), 'áéíóúüñ', 'aeiouun')
			      LIKE '%' || TRANSLATE(LOWER(:texto), 'áéíóúüñ', 'aeiouun') || '%'
			   OR a.documento LIKE '%' || :texto || '%'
			ORDER BY a.id ASC
			""", nativeQuery = true)
	List<Aprendiz> buscarPorTexto(@Param("texto") String texto);
}
