package com.sistemas_inventario_backend.entidades;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "recurso_tipo")
@Data
public class Recurso_Tipo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long codigo;

    @ManyToOne
    @JoinColumn(name = "recurso_codigo")
    private Recurso recurso;

    private String nombre;

    private Boolean activo = true;




    /*

ACREGAR MANUALMENTE
CODIGO  ACTIVO  NOMBRE      RECURSO_CODIGO
0       1       NO APLICA   1

ALTER TABLE recurso_tipo AUTO_INCREMENT = 1;


    INSERT INTO recurso_tipo (codigo, activo, nombre, recurso_codigo) VALUES
    (1, 1, 'LASFLORES',     1),
    (2, 1, 'SAGAROFLOWERS', 1),
    (3, 1, 'GMAIL',         1),
    (4, 1, 'FIJO',          2),
    (5, 1, 'MOVIL',         2),
    (6, 1, 'PROPIO',        3),
    (7, 1, 'TERCERO',       3);


     */
}
