package com.sistemas_inventario_backend.repositorios;


import com.sistemas_inventario_backend.entidades.DispositivoMovil_Detalle;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface DispositivoMovil_DetalleRepository extends JpaRepository<DispositivoMovil_Detalle, Long> {


    Optional<DispositivoMovil_Detalle> findByAsignacionConsecutivo(Long consecutivo);


}
