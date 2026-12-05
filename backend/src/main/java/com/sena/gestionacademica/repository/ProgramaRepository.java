package com.sena.gestionacademica.repository;

import com.sena.gestionacademica.model.Programa;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositorio JPA para gestionar operaciones de persistencia sobre {@link Programa}.
 */
public interface ProgramaRepository extends JpaRepository<Programa, Long> {

	List<Programa> findAllByOrderByIdAsc();

	boolean existsByCodigoIgnoreCase(String codigo);

	boolean existsByCodigoIgnoreCaseAndIdNot(String codigo, Long id);
}
