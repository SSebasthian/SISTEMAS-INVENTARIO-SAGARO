package com.sistemas_inventario_backend.entidades;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.time.LocalDate;


@Entity
@Table(name = "equipodecomputo")
@Getter
@Setter
@NoArgsConstructor
public class EquipoDeComputo {

    @Id
    @Column(unique = true, nullable = false, length = 50)
    private String serial;

    private String plaqueta;
    private String facturaCompra;
    private LocalDate fechaCompra;
    private Boolean activo = true;
    private String descripcion; // observaciones
    private String estado;

    // Especificaciones tecnicas (simples)
    private String ram;
    private String tipoRam;
    private String procesador;
    private String disco;
    private String tipoDisco;
    private Integer  bits;

    // Relaciones ManyToOne con catalogos
    @ManyToOne
    @JoinColumn(name = "codigo_tipo")
    private DispositivoTecnologico_Tipo tipo;

    @ManyToOne
    @JoinColumn(name = "codigo_marca")
    private DispositivoTecnologico_Marca marca;

    @ManyToOne
    @JoinColumn(name = "codigo_modelo")
    private DispositivoTecnologico_Modelo modelo;

    @ManyToOne
    @JoinColumn(name = "codigo_so")
    private SistemaOperativo sistemaOperativo;

    @ManyToOne
    @JoinColumn(name = "codigo_versionso")
    private sistemaoperativo_version versionSO;
}


/*

    ALTER TABLE equipodecomputo AUTO_INCREMENT = 1;

 */