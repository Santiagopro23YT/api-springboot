# Historial de cambios

Registro de los commits del repositorio, agrupados por la integración (Pull Requests) que los llevó de `dev` a `main`. Cada commit enlaza a su detalle en GitHub.

## [En preparación] — Arquitectura por capas (Spring Boot + PostgreSQL)

Migración del prototipo basado en `json-server` (`actividadJson`) hacia una aplicación web por capas con backend en **Java + Spring Boot**, base de datos **PostgreSQL** en Docker y cliente web en `front-end/`.

### Documentación inicial ([#1](https://github.com/Santiagopro23YT/api-springboot/pull/1), [#2](https://github.com/Santiagopro23YT/api-springboot/pull/2))

- [`a545041`](https://github.com/Santiagopro23YT/api-springboot/commit/a545041) Initial commit
- [`6ea4872`](https://github.com/Santiagopro23YT/api-springboot/commit/6ea4872) docs: adaptar la documentación inicial al proyecto spring boot

### Base Docker y Spring Boot con `/health` ([#3](https://github.com/Santiagopro23YT/api-springboot/pull/3), [#4](https://github.com/Santiagopro23YT/api-springboot/pull/4), [#5](https://github.com/Santiagopro23YT/api-springboot/pull/5))

- [`18f0dc5`](https://github.com/Santiagopro23YT/api-springboot/commit/18f0dc5) docs: retirar documento de pruebas y ajustar referencias
- [`91faf61`](https://github.com/Santiagopro23YT/api-springboot/commit/91faf61) build(docker): configurar postgresql, variables de entorno y gitignore
- [`ce04fda`](https://github.com/Santiagopro23YT/api-springboot/commit/ce04fda) feat(backend): inicializar spring boot con endpoint health y cors
- [`44b2ab2`](https://github.com/Santiagopro23YT/api-springboot/commit/44b2ab2) docs: registrar avance de docker, postgresql y endpoint health
- [`874ff05`](https://github.com/Santiagopro23YT/api-springboot/commit/874ff05) docs: simplificar readme para mayor claridad

### Modelo, repositorios y controladores REST ([#6](https://github.com/Santiagopro23YT/api-springboot/pull/6), [#7](https://github.com/Santiagopro23YT/api-springboot/pull/7), [#9](https://github.com/Santiagopro23YT/api-springboot/pull/9))

- [`5d2a1b2`](https://github.com/Santiagopro23YT/api-springboot/commit/5d2a1b2) feat(model): definir entidades y validaciones de programas y aprendices
- [`c19d7c7`](https://github.com/Santiagopro23YT/api-springboot/commit/c19d7c7) feat(repository): implementar repositorios jpa y busqueda personalizada
- [`d025c19`](https://github.com/Santiagopro23YT/api-springboot/commit/d025c19) feat(controller): centralizar manejo de errores http en json
- [`53f4603`](https://github.com/Santiagopro23YT/api-springboot/commit/53f4603) feat(controller): exponer crud rest de programas
- [`a5f4824`](https://github.com/Santiagopro23YT/api-springboot/commit/a5f4824) feat(controller): exponer crud rest y búsqueda de aprendices
- [`ff8da36`](https://github.com/Santiagopro23YT/api-springboot/commit/ff8da36) test(controller): cubrir crud, búsqueda y errores http de la api
- [`c5663c9`](https://github.com/Santiagopro23YT/api-springboot/commit/c5663c9) docs: registrar controladores rest y manejo de errores

### Integración del cliente web ([#8](https://github.com/Santiagopro23YT/api-springboot/pull/8), [#7](https://github.com/Santiagopro23YT/api-springboot/pull/7), [#9](https://github.com/Santiagopro23YT/api-springboot/pull/9))

- [`25cb9c7`](https://github.com/Santiagopro23YT/api-springboot/commit/25cb9c7) fix(repository): ignorar tildes en la búsqueda personalizada de aprendices
- [`9039041`](https://github.com/Santiagopro23YT/api-springboot/commit/9039041) feat(front-end): incorporar cliente web del prototipo json-server
- [`4ab0c38`](https://github.com/Santiagopro23YT/api-springboot/commit/4ab0c38) feat(front-end): conectar cliente web con la api de spring boot
- [`f44df03`](https://github.com/Santiagopro23YT/api-springboot/commit/f44df03) docs: documentar ejecución e integración del cliente web

### Evidencias de funcionamiento ([#10](https://github.com/Santiagopro23YT/api-springboot/pull/10), [#11](https://github.com/Santiagopro23YT/api-springboot/pull/11), [#12](https://github.com/Santiagopro23YT/api-springboot/pull/12))

- [`127f195`](https://github.com/Santiagopro23YT/api-springboot/commit/127f195) docs: agregar evidencias de funcionamiento del aplicativo
