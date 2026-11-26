package com.sistemas_inventario_backend.entidades;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "correoscorporativos")
@Data
public class CorreosCorporativos {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long codigo;

    @Column(unique = true, nullable = false)
    private String direccion;       // (unico)
    private String clave;           //  encriptada
    private Boolean activo = true;

    @ManyToOne
    @JoinColumn(name = "recurso_codigo", nullable = false)
    private Recurso recurso;

    @ManyToOne
    @JoinColumn(name = "recurso_tipo_codigo", nullable = false)
    private Recurso_Tipo recursoTipo;
}




/*

ACREGAR MANUALMENTE
CODIGO  ACTIVO  DIRECCION   RECURSO_CODIGO  RECURSO_TIPO_CODIGO
0       1       NO APLICA   1               0


ALTER TABLE correoscorporativos AUTO_INCREMENT = 1;


    INSERT INTO correoscorporativos
    (codigo, activo, clave, direccion, recurso_codigo, recurso_tipo_codigo)
VALUES
    (1,  1, '8mHoZnKWi8npcjB8TC4KMg==',                                'CONFIRMACION@LASFLORES.COM',                1, 1),
    (2,  1, 'XqbqZ/KrOwhdv25VaGN/vQ==',                                'DESPACHOS@LASFLORES.COM',                   1, 1),
    (3,  1, 'wwNcnjSImEwcC6m+ulA+oA==',                                'ETIQUETAS@LASFLORES.COM',                   1, 1),
    (4,  1, 'BNfepabd2/T22zdgyoKREQ==',                                'FITOS@LASFLORES.COM',                       1, 1),
    (5,  1, 'S3SfNgJ1CIxuyALd4EzJVg==',                                'GUIASCLAVEL@LASFLORES.COM',                 1, 1),
    (6,  1, 'GAJoFjJZVRxsc9cJBKGnbA==',                                'HVZ@LASFLORES.COM',                         1, 1),
    (7,  1, 'xQFevaW1JdBWh+1lz8yl9w==',                                'LABORATORIOSUELOS@LASFLORES.COM',           1, 1),
    (8,  1, 'CwP9wdOhZaXlEp4lB4pr7Q==',                                'LEONARDOR@LASFLORES.COM',                   1, 1),
    (9, 1, 'GAJoFjJZVRxsc9cJBKGnbA==',                                'MANUEL_RUBIO@LASFLORES.COM',                1, 1),
    (10, 1, 'ojFnudFLlGP3Zw8OYt0W2Q==',                                'NATHALIE@LASFLORES.COM',                    1, 1),
    (11, 1, 'pjHHzXRzaAYrSVszh7KFwA==',                                'POSTCOSECHA@LASFLORES.COM',                 1, 1),
    (12, 1, 'nCe7Agn8PRfojiCu0s1hgA==',                                'SGI@LASFLORES.COM',                         1, 1),
    (13, 1, 'StOKQM54W9lvqiHPF2HRng==',                                'SGI2@LASFLORES.COM',                        1, 1),
    (14, 1, 'B5DYv/W3sPhPrXTTv8Vj9w==',                                'SISTEMAS@LASFLORES.COM',                    1, 1),
    (15, 1, 'k6RBr++8lT0TxgzL5CPnd/HDZSnOgjNOIsLF8DAd3TU=',            'SUPERVISORPOSTCLAVEL@LASFLORES.COM',        1, 1),
    (16, 1, 'RVA/lXdXRWUukPXdwrmK2Q==',                                'VENTAS2@LASFLORES.COM',                     1, 1),
    (17, 1, 'yR+4f9w0L1Z0pj1/i+r1Rg==',                                'VENTAS4@LASFLORES.COM',                     1, 1),
    (18, 1, '2xoH/g/cLGYPH1Xxdhz7qQ==',                                'VENTAS5@LASFLORES.COM',                     1, 1),
    (19, 1, '2fxEQ6kpgd/WDMwqzMuvdg==',                                'GHUMANA3@SAGAROFLOWERS.COM',                1, 2),
    (20, 1, '5a721Zv7T7GVeAS1ng4/lA==',                                'ALMACEN@SAGAROFLOWERS.COM',                 1, 2),
    (21, 1, 'vMGgtYoMkvTlNJ9cEpKNZAeFR/4meSmw6NvxXQnIuL4=',            'AUXESTADISTICACLAVEL@SAGAROFLOWERS.COM',    1, 2),
    (22, 1, 'YtnpD5XO7oKYVFHU9LR+lg==',                                'AUXMIPECLAVEL@SAGAROFLOWERS.COM',           1, 2),
    (23, 1, 'HXbs+Ccp+ueeiY5DBHAo3g==',                                'AUXPOSTCOSECHA@SAGAROFLOWERS.COM',          1, 2),
    (24, 1, 'wu223Uv5RzOLbaPSUUr/aw==',                                'COMPRAS@SAGAROFLOWERS.COM',                 1, 2),
    (25, 1, 'euMpS0Lg1gYmr+skati9cw==',                                'CONTABI@SAGAROFLOWERS.COM',                 1, 2),
    (26, 1, '+PoiCnLKqU+jZCgQRr4EPA==',                                'CONTABI2@SAGAROFLOWERS.COM',                1, 2),
    (27, 1, 'GmHMEC+u5Jx4TXchRFevHw==',                                'CONTABI3@SAGAROFLOWERS.COM',                1, 2),
    (28, 1, '5GCFb7DIrJ0FP5CzgwK6zw==',                                'CONTABI4@SAGAROFLOWERS.COM',                1, 2),
    (29, 1, '1XRAbUoz4F5nG9B8eUmaow==',                                'CONTABI5@SAGAROFLOWERS.COM',                1, 2),
    (30, 1, 'GigHsUfHKY6ms7saseXdrg==',                                'CONTABI6@SAGAROFLOWERS.COM',                1, 2),
    (31, 1, 'EPyERX5RT+cCxPiZjq/2Bw==',                                'DESPACHOS@SAGAROFLOWERS.COM',               1, 2),
    (32, 1, 'wx550xcRJJOuWhihSOzogA==',                                'DESPACHOSCLAVEL@SAGAROFLOWERS.COM',         1, 2),
    (33, 1, '0WPC8uxVOb4XTETXF+ySuQ==',                                'DIEGOVERA@SAGAROFLOWERS.COM',               1, 2),
    (34, 1, 'F18XscpA/PwVlSqdwvFgiw==',                                'DIRCLAVEL@SAGAROFLOWERS.COM',               1, 2),
    (35, 1, 'ugiKY9vHD0wntDXNZD0aPweFR/4meSmw6NvxXQnIuL4=',            'ESTADISTICACLAVEL@SAGAROFLOWERS.COM',       1, 2),
    (36, 1, 'pF6DJlktUlJxzFFnIr9bpg==',                                'ETIQUETAS@SAGAROFLOWERS.COM',               1, 2),
    (37, 1, 'ZnfAW9Kc4oZycudu+V7IbA==',                                'EXPORTACIONES@SAGAROFLOWERS.COM',           1, 2),
    (38, 1, 'Z0JV8eWZh9IN81yYk0bYBw==',                                'EXPORTACIONES2@SAGAROFLOWERS.COM',          1, 2),
    (39, 1, 'XzMnOvoyUprCp4rXyZYNKw==',                                'EXPORTACIONES3@SAGAROFLOWERS.COM',          1, 2),
    (40, 1, 'U4ae6TSAYmFILfpNTXeQ6g==',                                'FACTURACION@SAGAROFLOWERS.COM',             1, 2),
    (41, 1, 'Da9Qh33dC1hd0cVNTilIBw==',                                'FESAGA@SAGAROFLOWERS.COM',                  1, 2),
    (42, 1, 'QGp7j1kGskVXi3dwkH8iOAeFR/4meSmw6NvxXQnIuL4=',            'FSAGARO@SAGAROFLOWERS.COM',                 1, 2),
    (43, 1, 'fjj+8MfztlOz8BgQnpYgag==',                                'GHUMANA@SAGAROFLOWERS.COM',                 1, 2),
    (44, 1, 'jRO8miRX/b4O74kNcnC2ng==',                                'GHUMANA2@SAGAROFLOWERS.COM',                1, 2),
    (45, 1, 'DoMoRCZbbzT64/VznqlaEQ==',                                'JAIROC@SAGAROFLOWERS.COM',                  1, 2),
    (46, 1, 'HBMLgeC8FgkjASes6JuFoA==',                                'JAVIERQ@SAGAROFLOWERS.COM',                 1, 2),
    (47, 1, 'MbDjCLjcj5D4qqXB2kdYaPGjtUAGRjf97rbGu5vzZes=',            'JGUERRERO@SAGAROFLOWERS.COM',               1, 2),
    (48, 1, '8gPNq6nXD2Dv0E955bJ5jA==',                                'LABORATORIO@SAGAROFLOWERS.COM',             1, 2),
    (49, 1, 'q/2LeyuzFwkNrd5JPMhgWg==',                                'LINEAETICA@SAGAROFLOWERS.COM',              1, 2),
    (50, 1, 'X2CJEgXmVDnfs7zjgLHuvA==',                                'LOGISTICA@SAGAROFLOWERS.COM',               1, 2),
    (51, 1, '74y+9P7qowFu1gnxhQMMLw==',                                'MANTENIMIENTO@SAGAROFLOWERS.COM',           1, 2),
    (52, 1, 'ALU2S+byVXzYvUkka02BNw==',                                'MIPE@SAGAROFLOWERS.COM',                    1, 2),
    (53, 1, 'TcvurjV59a6FvPGXTvgOdA==',                                'MIPECLAVEL@SAGAROFLOWERS.COM',              1, 2),
    (54, 1, 'Xvh60j79y4aZ+8aj9YAUEQ==',                                'MPEREZ@SAGAROFLOWERS.COM',                  1, 2),
    (55, 1, 'aki/KnyBL1ScvM7oKzPoSQ==',                                'NOMINA@SAGAROFLOWERS.COM',                  1, 2),
    (56, 1, 'evXsGM7qixjv6Ipu/kBQqA==',                                'NOMINA2@SAGAROFLOWERS.COM',                 1, 2),
    (57, 1, 'TJ3Bq1ySISiFXeEw1QgmKvKcMcJRlSAspqvt6bHM558=',            'PERSONAL@SAGAROFLOWERS.COM',                1, 2),
    (58, 1, 'g84iP0LVmm9QVtWgrO36ig==',                                'POSTCLAVEL@SAGAROFLOWERS.COM',              1, 2),
    (59, 1, 'YxCN0RsAEUxjviOQ4iLRXQ==',                                'POSTROSAS@SAGAROFLOWERS.COM',               1, 2),
    (60, 1, 'NU6B3Z7dwWoPF62G+41OQg==',                                'PRODUCC@SAGAROFLOWERS.COM',                 1, 2),
    (61, 1, 'Vr9QEn8Mle72P+hYPllUWw==',                                'PROTECCIONDEDATOS@SAGAROFLOWERS.COM',       1, 2),
    (62, 1, 'eZMXg4AEWK+4GgJxr3AlMQ==',                                'RECEPCION@SAGAROFLOWERS.COM',               1, 2),
    (63, 1, 'kQAmYAtMUVx82cb5l+evtA==',                                'RECIBOFACTURACION@SAGAROFLOWERS.COM',       1, 2),
    (64, 1, 'tpzVVWEadeERodyKUAzRLQ==',                                'SALUDOCUPACIONAL2@SAGAROFLOWERS.COM',       1, 2),
    (65, 1, 'Xj8coJNuuXmxNUInroShdA==',                                'SALUDOCUPACIONAL3@SAGAROFLOWERS.COM',       1, 2),
    (66, 1, 'wk/TVqeU+NURfxF+oEzUkg==',                                'SECGHUM@SAGAROFLOWERS.COM',                 1, 2),
    (67, 1, 'wN+CE2Tfhr0r4QDla7aNrg==',                                'SEGURIDAD@SAGAROFLOWERS.COM',               1, 2),
    (68, 1, '86KC2B024oC+h1sz1TO2Zg==',                                'SGI@SAGAROFLOWERS.COM',                     1, 2),
    (69, 1, 'vle+7yTRokghrBXAXEtcUA==',                                'SISTEMAS@SAGAROFLOWERS.COM',                1, 2),
    (70, 1, 'aXEa9AKlbJufsqbZ3Gxo8g==',                                'TESORERIA@SAGAROFLOWERS.COM',               1, 2),
    (71, 1, 'Acz0eHPe5aPH4STtztnIlA==',                                'TESORERIA2@SAGAROFLOWERS.COM',              1, 2),
    (72, 1, 'z16vPr0XNRfi88OH08xhJg==',                                'VIVIANAM@SAGAROFLOWERS.COM',                1, 2),
    (73, 1, 'Acz0eHPe5aPH4STtztnIlA==',                                'ARCHIVO.SAGAROFLOWERS@GMAIL.COM',           1, 3),
    (74, 1, 'sH7mP17h1ZB2vR6bUg4QXg==',                                'PRODUCCION.SAGAROFLOWERS@GMAIL.COM',        1, 3),
    (75, 1, 'oAXL6iSkJd4NdzCwVH/6jA==',                                'SAGAROFLOWERS.POSTCLAVEL@GMAIL.COM',        1, 3),
    (76, 1, 'oAXL6iSkJd4NdzCwVH/6jA==',                                'SAGAROFLOWERS.PRODUCION@GMAIL.COM',         1, 3),
    (77, 1, 'oAXL6iSkJd4NdzCwVH/6jA==',                                'SAGAROFLOWERS.VENTAS@GMAIL.COM',            1, 3),
    (78, 1, 'oAXL6iSkJd4NdzCwVH/6jA==',                                'SOPORTE.SAGAROFLOWERS@GMAIL.COM',           1, 3),
    (79, 1, 'FI3eP10ciiEqugRlnOSDYQ==',                                'SOPORTE.CELULAR.FS@GMAIL.COM',              1, 3),
    (80, 1, 'sH7mP17h1ZB2vR6bUg4QXg==',                                'SST.SAGAROFLOWERS@GMAIL.COM',               1, 3);
    (81, 1, 'sH7mP17h1ZB2vR6bUg4QXg=='),                               'CULTIVOROSAS.SAGAROFLOWERS@GMAIL.COM',      1, 3);


ALTER TABLE correoscorporativos AUTO_INCREMENT = 1;

 */