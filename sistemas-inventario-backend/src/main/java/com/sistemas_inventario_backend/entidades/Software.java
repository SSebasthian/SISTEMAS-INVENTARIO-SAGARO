package com.sistemas_inventario_backend.entidades;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "software")
@Getter
@Setter
@NoArgsConstructor
public class Software {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long codigo;

    @Column(nullable = false)
    private String nombre; // "Google Chrome", "Microsoft Office 2019"

    @Column(name = "ruta_imagen")
    private String rutaImagen;

    @ManyToOne
    @JoinColumn(name = "softwaretipo_codigo", nullable = false)
    private Software_Tipo tipo;

    private Boolean activo = true;
}




/*




ALTER TABLE software AUTO_INCREMENT = 1;


INSERT INTO software (codigo, activo, nombre, ruta_imagen, softwaretipo_codigo) VALUES
    (1,  1, 'SIN PROTECCION',         NULL, 1),
    (2,  1, 'BITDEFENDER',         NULL, 1),
    (3,  1, 'WINDOWS DEFENDER',    NULL, 1),
    (4,  1, 'BACULA',              NULL, 2),
    (5,  1, 'COBIAN',              NULL, 2),
    (6,  1, 'MANUAL',              NULL, 2),
    (7,  1, 'NUBE',                NULL, 2),
    (8,  1, 'GOOGLE CHROME',       NULL, 3),
    (9,  1, 'MICROSOFT EDGE',      NULL, 3),
    (10,  1, 'MOZILLA FIREFOX',     NULL, 3),
    (11, 1, 'BRAVE',               NULL, 3),
    (12, 1, 'OPERA',               NULL, 3),
    (13, 1, 'LIBRE OFFICE',        NULL, 4),
    (14, 1, 'OFFICE 2003',         NULL, 4),
    (15, 1, 'OFFICE 2007',         NULL, 4),
    (16, 1, 'OFFICE 2010',         NULL, 4),
    (17, 1, 'OFFICE 2013',         NULL, 4),
    (18, 1, 'OFFICE 2016',         NULL, 4),
    (19, 1, 'OFFICE 2019',         NULL, 4),
    (20, 1, 'OFFICE 2021',         NULL, 4),
    (21, 1, 'OFFICE 2024',         NULL, 4),
    (22, 1, 'ADOBE ACROBAT',       NULL, 5),
    (23, 1, 'ARCHITEC 10',         NULL, 5),
    (24, 1, 'EPOP',                NULL, 6),
    (25, 1, 'WHATSAPP',            NULL, 6),
    (26, 1, 'MICROSOFT TEAMS',     NULL, 6),
    (27, 1, 'ZOOM',                NULL, 6),
    (28, 1, 'GOOGLE MEET',         NULL, 6),
    (29, 1, 'COMPRESION WINDOWS',  NULL, 7),
    (30, 1, '7-ZIP',               NULL, 7),
    (31, 1, 'WINZIP',              NULL, 7),
    (32, 1, 'WINRAR',              NULL, 7),
    (33, 1, 'ZEBRA DESINGNER',     NULL, 8),
    (34, 1, 'LABEL MATRIX',        NULL, 8),
    (35, 1, 'EASYLOG USB',         NULL, 9);



    ALTER TABLE software AUTO_INCREMENT = 1;

 */