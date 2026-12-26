package com.sistemas_inventario_backend.repositorios;

import com.sistemas_inventario_backend.entidades.Usuarios;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

// --------------------------------------------------------
// Esta interfaz es el repositorio encargado de acceder a la tabla
// "usuarios" en la base de datos mediante Spring Data JPA.
// JpaRepository proporciona automaticamente:
//  - CRUD completo (guardar, buscar, eliminar).
//  - Paginacion y ordenamiento.
//  - Consultas personalizadas por nombre del metodo.
// --------------------------------------------------------

public interface UsuariosRepository extends JpaRepository<Usuarios, Long> {

    Usuarios findByUsuario(String usuario);

    //ROL
    long countByRolId(Long rolId);

    List<Usuarios> findByRolId(Long rolId);

    boolean existsByRol_Id(Long rolId);


    // Verifica si hay al menos un usuario ACTIVO con ese rol
    boolean existsByRol_IdAndActivoTrue(Long rolId);


    // Cuenta solo los usuarios ACTIVOS de ese rol
    long countByRolIdAndActivoTrue(Long rolId);
}
