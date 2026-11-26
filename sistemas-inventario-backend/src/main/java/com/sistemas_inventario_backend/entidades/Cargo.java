package com.sistemas_inventario_backend.entidades;


import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.HashSet;
import java.util.Set;

@Entity                     // Indica que esta clase es una entidad (tabla en la base de datos)
@Table(name = "cargo")       // Nombre real de la tabla en la base de datos
@Getter
@Setter
@NoArgsConstructor                    // Genera Automaticamente getters, setters, toString, equals y hashCode
public class Cargo {
    @Id                                                             // Llave primaria de la tabla
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    // MySQL generara el ID automaticamente (auto-increment)
    private Long codigo;

    @Column(unique = true, nullable = false)
    private String descripcion;
    private Boolean activo = true;
}


/*

INSERT INTO cargo (codigo, descripcion, activo) VALUES
    (1, 'PRESIDENCIA', 1),
    (2, 'DIRECTOR', 1),
    (3, 'DIRECTOR CLAVEL', 1),
    (4, 'DIRECTOR ROSAS', 1),
    (5, 'GERENTE', 1),
    (6, 'JEFE', 1),
    (7, 'JEFE CLAVEL', 1),
    (8, 'JEFE ROSAS', 1),
    (9, 'CUMPLIMIENTO', 1),
    (10, 'COORDINADOR', 1),
    (11, 'SUPERVISOR', 1),
    (12, 'MEDICO', 1),
    (13, 'ASISTENTE', 1),
    (14, 'AUXILIAR', 1),
    (15, 'ANALISTA', 1),
    (16, 'SECRETARIA', 1),
    (17, 'ASEGURAMIENTO', 1),
    (18, 'FACILITADOR', 1),
    (19, 'OPERARIO', 1),
    (20, 'SUPERVISOR CLAVEL', 1),
    (21, 'SUPERVISOR ROSAS', 1),
    (22, 'TRABAJADOR CLAVEL', 1),
    (23, 'TRABAJADOR ROSAS', 1),
    (24, 'LABORES ESPEC CLAVEL', 1),
    (25, 'LABORES ESPEC ROSAS', 1),
    (26, 'PASANTE', 1);


ALTER TABLE cargo AUTO_INCREMENT = 1;


INSERT INTO cargosxarea (area_codigo, cargo_codigo) VALUES
    (1, 1),
    (1, 2),
    (20, 2),
    (17, 3),
    (17, 4),
    (1, 5),
    (22, 5),
    (1, 6),
    (2, 6),
    (4, 6),
    (5, 6),
    (9, 6),
    (11, 6),
    (12, 6),
    (14, 6),
    (19, 6),
    (21, 6),
    (17, 7),
    (17, 8),
    (1, 9),
    (10, 10),
    (13, 11),
    (15, 11),
    (16, 11),
    (18, 11),
    (21, 12),
    (5, 13),
    (9, 13),
    (10, 13),
    (11, 13),
    (14, 13),
    (20, 13),
    (21, 13),
    (22, 13),
    (2, 14),
    (3, 14),
    (5, 14),
    (9, 14),
    (10, 14),
    (11, 14),
    (14, 14),
    (20, 14),
    (21, 14),
    (22, 14),
    (14, 15),
    (1, 16),
    (11, 16),
    (17, 16),
    (14, 18),
    (6, 19),
    (7, 19),
    (8, 19),
    (10, 19),
    (15, 19),
    (16, 19),
    (6, 20),
    (8, 20),
    (17, 20),
    (7, 21),
    (8, 21),
    (17, 21),
    (6, 22),
    (8, 22),
    (12, 22),
    (15, 22),
    (17, 22),
    (7, 23),
    (8, 23),
    (12, 23),
    (16, 23),
    (17, 23),
    (6, 24),
    (8, 24),
    (15, 24),
    (7, 25),
    (8, 25),
    (16, 25),
    (2, 26),
    (3, 26),
    (4, 26),
    (5, 26),
    (9, 26),
    (10, 26),
    (11, 26),
    (17, 26),
    (19, 26),
    (20, 26),
    (21, 26),
    (22, 26);

 */