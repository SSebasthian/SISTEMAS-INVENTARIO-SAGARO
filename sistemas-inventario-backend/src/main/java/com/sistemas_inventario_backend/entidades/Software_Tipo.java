package com.sistemas_inventario_backend.entidades;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "software_tipo")
@Getter
@Setter
@NoArgsConstructor
public class Software_Tipo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long codigo;

    @Column(unique = true, nullable = false)
    private String descripcion; // "NAVEGADOR", "OFFICE", "LECTOR PDF", "COMPRESOR"

    private Boolean activo = true;
}


/*

ALTER TABLE software_tipo AUTO_INCREMENT = 1;

INSERT INTO software_tipo (codigo, activo, descripcion) VALUES
    (1,  1, 'ANTIVIRUS'),
    (2,  1, 'BACKUP'),
    (3,  1, 'NAVEGADOR'),
    (4,  1, 'OFFICE'),
    (5,  1, 'VISOR PDF'),
    (6,  1, 'COMUNICACION'),
    (7,  1, 'COMPRESION'),
    (8,  1, 'ETIQUETADO'),
    (9,  1, 'MONITOREO'),
    (10, 1, 'CONTROL ACCESO'),
    (11, 1, 'VIDEO VIGILANCIA');



    ALTER TABLE software_tipo AUTO_INCREMENT = 1;

 */