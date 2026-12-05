package com.sena.gestionacademica.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Past;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

// Modulo model: entidad Aprendiz mapeada a la tabla aprendices
@Entity
@Table(name = "aprendices")
public class Aprendiz {

	// Identificador autogenerado
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	// Documento, nombres y apellidos con sus validaciones
	@NotBlank(message = "El documento es obligatorio.")
	@Pattern(
			regexp = "^(?!0+$)\\d{5,12}$",
			message = "El documento debe tener entre 5 y 12 dígitos y no puede ser solo ceros."
	)
	@Column(nullable = false, unique = true, length = 20)
	private String documento;

	@NotBlank(message = "Los nombres son obligatorios.")
	@Size(min = 2, max = 60, message = "Los nombres deben tener entre 2 y 60 caracteres.")
	@Column(nullable = false, length = 60)
	private String nombres;

	@NotBlank(message = "Los apellidos son obligatorios.")
	@Size(min = 2, max = 60, message = "Los apellidos deben tener entre 2 y 60 caracteres.")
	@Column(nullable = false, length = 60)
	private String apellidos;

	// Datos de contacto: correo unico y telefono opcional
	@NotBlank(message = "El correo electrónico es obligatorio.")
	@Email(message = "El formato del correo electrónico no es válido.")
	@Size(max = 120, message = "El correo no puede superar los 120 caracteres.")
	@Column(nullable = false, unique = true, length = 120)
	private String correo;

	@Pattern(
			regexp = "^(?!0+$)\\d{7,10}$",
			message = "El teléfono debe tener entre 7 y 10 dígitos y no puede ser solo ceros."
	)
	@Column(length = 20)
	private String telefono;

	// Fecha de nacimiento, ciudad y estado (Activo por defecto)
	@Past(message = "La fecha de nacimiento debe ser anterior a la fecha actual.")
	@Column(name = "fecha_nacimiento")
	private LocalDate fechaNacimiento;

	@Size(min = 2, max = 60, message = "La ciudad debe tener entre 2 y 60 caracteres.")
	@Column(length = 60)
	private String ciudad;

	@Pattern(
			regexp = "^(?i)(Activo|Inactivo)$",
			message = "El estado debe ser Activo o Inactivo."
	)
	@Column(nullable = false, length = 20)
	private String estado = "Activo";

	// Limpia espacios y normaliza correo y estado antes de guardar
	@PrePersist
	@PreUpdate
	void normalizarDatos() {
		if (documento != null) documento = documento.trim();
		if (nombres != null) nombres = nombres.trim();
		if (apellidos != null) apellidos = apellidos.trim();
		if (correo != null) correo = correo.trim().toLowerCase();
		telefono = limpiarOpcional(telefono);
		ciudad = limpiarOpcional(ciudad);
		if (estado == null || estado.isBlank()) {
			estado = "Activo";
		} else {
			estado = estado.trim().equalsIgnoreCase("Inactivo") ? "Inactivo" : "Activo";
		}
	}

	// Convierte los textos vacios en null
	private static String limpiarOpcional(String valor) {
		return (valor == null || valor.isBlank()) ? null : valor.trim();
	}

	// Getters y setters
	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public String getDocumento() {
		return documento;
	}

	public void setDocumento(String documento) {
		this.documento = documento;
	}

	public String getNombres() {
		return nombres;
	}

	public void setNombres(String nombres) {
		this.nombres = nombres;
	}

	public String getApellidos() {
		return apellidos;
	}

	public void setApellidos(String apellidos) {
		this.apellidos = apellidos;
	}

	public String getCorreo() {
		return correo;
	}

	public void setCorreo(String correo) {
		this.correo = correo;
	}

	public String getTelefono() {
		return telefono;
	}

	public void setTelefono(String telefono) {
		this.telefono = limpiarOpcional(telefono);
	}

	public LocalDate getFechaNacimiento() {
		return fechaNacimiento;
	}

	public void setFechaNacimiento(LocalDate fechaNacimiento) {
		this.fechaNacimiento = fechaNacimiento;
	}

	public String getCiudad() {
		return ciudad;
	}

	public void setCiudad(String ciudad) {
		this.ciudad = limpiarOpcional(ciudad);
	}

	public String getEstado() {
		return estado;
	}

	public void setEstado(String estado) {
		this.estado = (estado == null || estado.isBlank()) ? "Activo" : estado.trim();
	}
}
