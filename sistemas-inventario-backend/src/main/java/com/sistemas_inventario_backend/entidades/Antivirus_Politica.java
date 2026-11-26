package com.sistemas_inventario_backend.entidades;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "antivirus_politica")
@Getter
@Setter
@NoArgsConstructor
public class Antivirus_Politica {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long codigo;

    @Column(nullable = false)
    private String politica;

    private Boolean puertosBloqueados;

    private Boolean activo = true;

    @ManyToOne
    @JoinColumn(name = "software_codigo", nullable = false)
    private Software software;

}



/*

ACREGAR MANUALMENTE
CODIGO  ACTIVO  POLITICA    PUERTOS_BLOQUEADOS  SOFTWARE_CODIGO
0       1       NO APLICA   0                   0


ALTER TABLE antivirus_politica AUTO_INCREMENT = 1;


INSERT INTO antivirus_politica
        (codigo, activo, politica, puertos_bloqueados, software_codigo)
VALUES
        (1, 1, 'SIN PROTECCION',           0, 0),
        (2, 1, 'CONTROL TOTAL (VIP)',      0, 1),
        (3, 1, 'BLOQUEO PAGINAS',          1, 1),
        (4, 1, 'SOLO LECTURA',             1, 1),
        (5, 1, 'PUERTOS BLOQUEADOS',       1, 1),
        (6, 1, 'PROTECCION EN TIEMPO REAL', 0, 2);


ALTER TABLE antivirus_politica AUTO_INCREMENT = 1;

*/
