package com.sistemas_inventario_backend.entidades;

import jakarta.persistence.*;
import lombok.Data;


@Entity
@Table(name = "dispositivosmoviles_detalle")
@Data
public class DispositivoMovil_Detalle {


    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long numero;

    @Column(nullable = false)
    private Boolean activo = true;

    // 1-a-1 con la asignacion generica (igual que EquipoDeComputo_Detalle)
    @OneToOne
    @JoinColumn(name = "asignacion_consecutivo",
            referencedColumnName = "consecutivo",
            nullable = false, unique = true)
    private DispositivoTecnologico_Asignaciones asignacion;

    // Movil asignado (por consistencia con EquipoDeComputo_Detalle.equipo)
    @ManyToOne
    @JoinColumn(name = "serial_movil",
            referencedColumnName = "serial",
            nullable = false)
    private DispositivoMovil dispositivoMovil;

    // Numero telefonico (opcional)
    @ManyToOne
    @JoinColumn(name = "linea_telefonica_codigo",
            referencedColumnName = "codigo")
    private LineaTelefonica lineaTelefonica;

    @Column(nullable = false)
    private Boolean entregadoConCargador = false;

    @Column(nullable = false)
    private Boolean entregadoConForro = false;

    @Column(nullable = false)
    private Boolean entregadoConVidrioTemplado = false;


}


/*


ALTER TABLE dispositivosmoviles_detalle AUTO_INCREMENT = 1;


 */