package com.sena.gestionacademica.repository;

import com.sena.gestionacademica.model.Programa;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

// Modulo repository: acceso a la tabla programas con Spring Data JPA
public interface ProgramaRepository extends JpaRepository<Programa, Long> {

	// Lista los programas ordenados por id
	List<Programa> findAllByOrderByIdAsc();

	// Consultas para validar que el codigo sea unico
	boolean existsByCodigoIgnoreCase(String codigo);

	boolean existsByCodigoIgnoreCaseAndIdNot(String codigo, Long id);
}
