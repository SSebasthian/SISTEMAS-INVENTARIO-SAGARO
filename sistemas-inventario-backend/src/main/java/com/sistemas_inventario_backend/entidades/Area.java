package com.sistemas_inventario_backend.entidades;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.HashSet;
import java.util.Set;

@Entity                     // Indica que esta clase es una entidad (tabla en la base de datos)
@Table(name = "area")       // Nombre real de la tabla en la base de datos
@Getter
@Setter
@NoArgsConstructor           // Genera Automaticamente getters, setters, toString, equals y hashCode
public class Area {

    @Id                                                             // Llave primaria de la tabla
    @GeneratedValue(strategy = GenerationType.IDENTITY)             // MySQL generara el ID automaticamente (auto-increment)
    private Long codigo;

    @Column(unique = true, nullable = false)
    private String descripcion;
    private Boolean activo = true;



    // Relacion muchos a muchos con Cargo
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "cargosxarea",                    // nombre de la tabla intermedia
            joinColumns = @JoinColumn(name = "area_codigo"),
            inverseJoinColumns = @JoinColumn(name = "cargo_codigo")
    )
    @OrderBy("codigo ASC")
    private Set<Cargo> cargos = new HashSet<>();
}


/*

INSERT INTO area (codigo, descripcion, activo) VALUES
    (1, 'ADMINISTRACION', 1),
    (2, 'ALMACEN', 1),
    (3, 'ARCHIVO', 1),
    (4, 'COMPRAS', 1),
    (5, 'CONTABILIDAD', 1),
    (6, 'CULTIVO CLAVEL', 1),
    (7, 'CULTIVO ROSAS', 1),
    (8, 'ESTADISTICA', 1),
    (9, 'EXPORTACIONES', 1),
    (10, 'FACTURACION', 1),
    (11, 'GESTION HUMANA', 1),
    (12, 'LABORATORIO', 1),
    (13, 'MANTENIMIENTO', 1),
    (14, 'NOMINA', 1),
    (15, 'POSTCOSECHA CLAVEL', 1),
    (16, 'POSTCOSECHA ROSAS', 1),
    (17, 'PRODUCCION', 1),
    (18, 'SEGURIDAD', 1),
    (19, 'SGI', 1),
    (20, 'SISTEMAS', 1),
    (21, 'SST', 1),
    (22, 'VENTAS', 1);

    ALTER TABLE area AUTO_INCREMENT = 1;

*/
