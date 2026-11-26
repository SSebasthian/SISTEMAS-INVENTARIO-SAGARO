package com.sistemas_inventario_backend.seguridad;

import org.springframework.boot.CommandLineRunner;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;


// Esta clase se ejecuta automaticamente cuando inicia la aplicacion Spring Boot
// Sirve para inicializar la base de datos por primera vez
@Component
public class IniciarBDPrimeraVez implements CommandLineRunner {

    private final JdbcTemplate jdbcTemplate;

    public IniciarBDPrimeraVez(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    @Transactional
    public void run(String... args) throws Exception {

        // 1. ROLES
        Integer cantidadRoles = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM rol", Integer.class);
        if (cantidadRoles != null && cantidadRoles == 0) {
            jdbcTemplate.update("INSERT INTO rol (id, nombre, activo) VALUES (1, 'ADMINISTRADOR', 1)");
            jdbcTemplate.update("INSERT INTO rol (id, nombre, activo) VALUES (2, 'APRENDIZ', 1)");
        }

        // 2. PERMISOS
        Integer cantidadPermisos = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM permisos", Integer.class);
        if (cantidadPermisos != null && cantidadPermisos == 0) {
            Object[][] permisos = {
                    {1L, "ADMIN", "VER"},
                    {2L, "ADMIN", "CREAR"},
                    {3L, "ADMIN", "EDITAR"},
                    {4L, "ADMIN", "ELIMINAR"},
                    {5L, "ADMIN", "ASIGNAR"},
                    {6L, "ADMIN", "REGISTRAR"},
                    {7L, "GESTION", "CONSULTAR"},
                    {8L, "GESTION", "REGISTRAR"},
                    {9L, "GESTION", "EDITAR"},
            };
            for (Object[] p : permisos) {
                jdbcTemplate.update(
                        "INSERT INTO permisos (id, modulo, accion, activo) VALUES (?, ?, ?, 1)",
                        p[0], p[1], p[2]
                );
            }
        }

        // 3. PERMISOS AL ADMINISTRADOR
        Integer cantidadPermisosAdmin = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM permisosxrol WHERE id_rol = 1", Integer.class);
        if (cantidadPermisosAdmin != null && cantidadPermisosAdmin == 0) {
            List<Long> ids = jdbcTemplate.queryForList("SELECT id FROM permisos ORDER BY id", Long.class);
            for (Long id : ids) {
                jdbcTemplate.update("INSERT INTO permisosxrol (id_rol, id_permiso) VALUES (1, ?)", id);
            }
        }

        // 4. USUARIO ADMIN
        Integer adminExiste = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM usuarios WHERE usuario = 'ADMIN'", Integer.class);

        if (adminExiste != null && adminExiste == 0) {
            // AHORA USA AES EN VEZ DE BCRYPT
            String claveEncriptada = SeguridadClave.encrypt("admin");

            jdbcTemplate.update(
                    """
                            INSERT INTO usuarios
                            (usuario, nombre, clave, activo, rol_id)
                            VALUES ('ADMIN', 'Nombre Usuario', ?, 1, 1)
                            """,
                    claveEncriptada
            );
            System.out.println("Usuario administrador creado correctamente (AES).");
        }
    }
}