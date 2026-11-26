package com.sistemas_inventario_backend.entidades;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "recurso") // nombre más claro
@Data
public class Recurso {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long codigo;

    @Column(unique = true, nullable = false)
    private String nombre;

    private Boolean activo = true;
}



/*


    ALTER TABLE recurso AUTO_INCREMENT = 1;


    INSERT INTO recurso (codigo, activo, nombre) VALUES
    (1, 1, 'CORREO'),
    (2, 1, 'LINEATELEFONICA'),
    (3, 1, 'PLATAFORMA');


 */