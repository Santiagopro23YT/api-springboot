package com.sena.gestionacademica.repository;

import com.sena.gestionacademica.model.Aprendiz;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

// - Modulo repository: aprendices
public interface AprendizRepository extends JpaRepository<Aprendiz, Long> {

	List<Aprendiz> findAllByOrderByIdAsc();

	boolean existsByDocumento(String documento);

	boolean existsByDocumentoAndIdNot(String documento, Long id);

	boolean existsByCorreoIgnoreCase(String correo);

	boolean existsByCorreoIgnoreCaseAndIdNot(String correo, Long id);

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
