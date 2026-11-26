package com.sistemas_inventario_backend.entidades;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "catalogo")
@Getter @Setter @NoArgsConstructor
public class Catalogo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long codigo;

    @Column(unique = true, nullable = false)
    private String nombre;   // "EQUIPO DE COMPUTO", "DISPOSITIVO MOVIL", "IMPRESORA"

    private Boolean activo = true;
}


/*

    INSERT INTO catalogo (codigo, nombre, activo)
    VALUES
            (1, 'EQUIPO DE COMPUTO', 1),
            (2, 'DISPOSITIVO MOVIL', 1),
            (3, 'IMPRESORA', 1);


ALTER TABLE catalogo AUTO_INCREMENT = 1;

 */
