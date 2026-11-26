package com.sistemas_inventario_backend.entidades;

import jakarta.persistence.*;
import lombok.Data;

import java.util.HashSet;
import java.util.Set;

@Entity                 // Indica que esta clase es una entidad (tabla en la base de datos)
@Table(name = "rol")    // Nombre real de la tabla en la base de datos
@Data                   // Genera Automaticamente getters, setters, toString, equals y hashCode
public class Rol {

    @Id                                                      // Llave primaria de la tabla
    @GeneratedValue(strategy = GenerationType.IDENTITY)      // MySQL generara el ID automaticamente (auto-increment)
    private Long id;

    @Column(nullable = false, unique = true)                // No permite nulos y debe ser unico
    private String nombre;

    @Column(nullable = false)
    private Boolean activo = true;


    @ManyToMany(fetch = FetchType.EAGER)                    // Relacion muchos-a-muchos
    @JoinTable(
            name = "permisosxrol",                           // Nombre de la tabla intermedia
            joinColumns = @JoinColumn(name = "id_rol"),
            inverseJoinColumns = @JoinColumn(name = "id_permiso")
    )
    private Set<Permisos> permisos = new HashSet<>();        // Conjunto de permisos asignados al rol
}


/*

    ALTER TABLE rol AUTO_INCREMENT = 1;


 */