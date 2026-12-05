package com.sena.gestionacademica.repository;

import com.sena.gestionacademica.model.Aprendiz;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

/**
 * Repositorio JPA para gestionar persistencia y búsquedas sobre {@link Aprendiz}.
 */
public interface AprendizRepository extends JpaRepository<Aprendiz, Long> {

	List<Aprendiz> findAllByOrderByIdAsc();

	boolean existsByDocumento(String documento);

	boolean existsByDocumentoAndIdNot(String documento, Long id);

	boolean existsByCorreoIgnoreCase(String correo);

	boolean existsByCorreoIgnoreCaseAndIdNot(String correo, Long id);

	@Query("""
			SELECT a FROM Aprendiz a
			WHERE LOWER(a.nombres) LIKE LOWER(CONCAT('%', :texto, '%'))
			   OR LOWER(a.apellidos) LIKE LOWER(CONCAT('%', :texto, '%'))
			   OR LOWER(CONCAT(a.nombres, ' ', a.apellidos)) LIKE LOWER(CONCAT('%', :texto, '%'))
			   OR a.documento LIKE CONCAT('%', :texto, '%')
			ORDER BY a.id ASC
			""")
	List<Aprendiz> buscarPorTexto(@Param("texto") String texto);
}
