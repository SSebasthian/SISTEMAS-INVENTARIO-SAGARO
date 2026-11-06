package com.sistemas_inventario_backend.repositorios;

import com.sistemas_inventario_backend.entidades.DispositivoTecnologico_Asignaciones;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DispositivoTecnologico_AsignacionesRepository extends JpaRepository<DispositivoTecnologico_Asignaciones, Long> {

    // Asignaciones activas de un empleado
    List<DispositivoTecnologico_Asignaciones> findByEmpleadoCedulaAndActivoTrue(String cedula);

    // Verificar si un serial tiene asignacion activa
    boolean existsBySerialActivoAndActivoTrue(String serialActivo);

    // Obtener asignacion activa de un serial
    DispositivoTecnologico_Asignaciones findFirstBySerialActivoAndActivoTrue(String serialActivo);

    // Historial completo de un activo (del mas reciente al mas antiguo)
    List<DispositivoTecnologico_Asignaciones> findBySerialActivoOrderByFechaAsignacionDesc(String serialActivo);

    // Todas las asignaciones de un empleado (historial completo)
    List<DispositivoTecnologico_Asignaciones> findByEmpleadoCedulaOrderByFechaAsignacionDesc(String cedula);


    // agregar un exists para evitar traer toda la lista
    boolean existsByEmpleadoCedulaAndActivoTrue(String cedula);
}