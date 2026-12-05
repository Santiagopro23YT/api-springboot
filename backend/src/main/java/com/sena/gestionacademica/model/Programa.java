package com.sena.gestionacademica.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

// Modulo model: entidad Programa mapeada a la tabla programas
@Entity
@Table(name = "programas")
public class Programa {

	// Identificador autogenerado
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	// Nombre y codigo unico del programa
	@NotBlank(message = "El nombre del programa es obligatorio.")
	@Size(min = 3, max = 120, message = "El nombre debe tener entre 3 y 120 caracteres.")
	@Column(nullable = false, length = 120)
	private String nombre;

	@NotBlank(message = "El código del programa es obligatorio.")
	@Size(min = 2, max = 20, message = "El código debe tener entre 2 y 20 caracteres.")
	@Pattern(
			regexp = "^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$",
			message = "El código solo admite letras, números y guiones intermedios."
	)
	@Column(nullable = false, unique = true, length = 20)
	private String codigo;

	// Nivel, duracion en meses y estado (Activo por defecto)
	@NotBlank(message = "El nivel es obligatorio.")
	@Pattern(
			regexp = "^(?i)(Técnico|Tecnólogo|Operario|Curso Corto)$",
			message = "El nivel debe ser Técnico, Tecnólogo, Operario o Curso Corto."
	)
	@Column(nullable = false, length = 40)
	private String nivel;

	@Min(value = 1, message = "La duración debe ser de al menos 1 mes.")
	@Max(value = 60, message = "La duración no puede superar los 60 meses.")
	private Integer duracion;

	@Pattern(
			regexp = "^(?i)(Activo|Inactivo)$",
			message = "El estado debe ser Activo o Inactivo."
	)
	@Column(nullable = false, length = 20)
	private String estado = "Activo";

	// Limpia espacios y normaliza codigo y estado antes de guardar
	@PrePersist
	@PreUpdate
	void normalizarDatos() {
		if (nombre != null) nombre = nombre.trim();
		if (codigo != null) codigo = codigo.trim().toUpperCase();
		if (nivel != null) nivel = nivel.trim();
		if (estado == null || estado.isBlank()) {
			estado = "Activo";
		} else {
			estado = estado.trim().equalsIgnoreCase("Inactivo") ? "Inactivo" : "Activo";
		}
	}

	// Getters y setters
	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getNombre() {
		return nombre;
	}

	public void setNombre(String nombre) {
		this.nombre = nombre;
	}

	public String getCodigo() {
		return codigo;
	}

	public void setCodigo(String codigo) {
		this.codigo = codigo;
	}

	public String getNivel() {
		return nivel;
	}

	public void setNivel(String nivel) {
		this.nivel = nivel;
	}

	public Integer getDuracion() {
		return duracion;
	}

	public void setDuracion(Integer duracion) {
		this.duracion = duracion;
	}

	public String getEstado() {
		return estado;
	}

	public void setEstado(String estado) {
		this.estado = (estado == null || estado.isBlank()) ? "Activo" : estado.trim();
	}
}
