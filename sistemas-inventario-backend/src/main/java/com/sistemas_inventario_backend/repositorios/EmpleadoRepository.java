package com.sistemas_inventario_backend.repositorios;

import com.sistemas_inventario_backend.entidades.Empleado;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;


// Repositorio para la entidad Empleado
// La clave primaria es String (cedula)
public interface EmpleadoRepository extends JpaRepository<Empleado, String> {


    // Metodo derivado de Spring Data JPA
    // Busca todos los empleados donde activo = true
    List<Empleado> findByActivoTrue();   // empleados activos

    // Metodo derivado
    // Busca empleados que aun NO tienen fecha de retiro (siguen activos en la empresa)
    List<Empleado> findByFechaRetiroIsNull();

    // Buscar en cedula, nombre y apellido con un solo parámetro
    @Query("SELECT e FROM Empleado e WHERE " +
            "LOWER(e.cedula) LIKE LOWER(CONCAT('%', :termino, '%')) OR " +
            "LOWER(e.nombre) LIKE LOWER(CONCAT('%', :termino, '%')) OR " +
            "LOWER(e.apellido) LIKE LOWER(CONCAT('%', :termino, '%'))")
    List<Empleado> buscarPorCedulaONombre(@Param("termino") String termino);

    List<Empleado> findAllByOrderByAreaCodigoAscCargoCodigoAsc();

    @Query("SELECT e FROM Empleado e WHERE e.activo = true ORDER BY e.area.codigo ASC, e.cargo.codigo ASC")
    List<Empleado> findActivosOrderByAreaAndCargo();
}

