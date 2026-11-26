package com.sistemas_inventario_backend.entidades;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalTime;

@Entity
@Table(name = "backup_informacion")
@Getter
@Setter
@NoArgsConstructor
public class Backup_Informacion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long codigo;

    @Column(unique = true)
    private String nombre;
    private String frecuencia;
    private String ubicacion;

    private String ubicacionExcluida;

    private Integer dia; // 1-7 o 1-31 segun frecuencia

    private Boolean activo = true;

    @Column(name = "hora", columnDefinition = "TIME")
    private LocalTime hora;

    @Column(nullable = false)
    private String tipo; // "EQUIPO" o "CORREO"

    @ManyToOne
    @JoinColumn(name = "software_codigo", nullable = false)
    private Software software;
}


/*

ALTER TABLE backup_informacion AUTO_INCREMENT = 1;


INSERT INTO backup_informacion
    (codigo, activo, dia, frecuencia, hora, nombre, tipo, ubicacion, ubicacion_excluida, software_codigo)
VALUES
(1,  1, 4,    'SEMANAL', '06:30:00', 'ALMACEN-JEFE',
 'EQUIPO',
 'C:/Users/ALMACEN/Documents;C:/Users/ALMACEN/Desktop;C:/Users/ALMACEN/Pictures',
 'C:/Users/ALMACEN/Documents/Archivos de Outlook', 4),

(2,  1, 4,    'SEMANAL', '06:40:00', 'ALMACEN-AUX',
 'EQUIPO',
 'C:/Users/AUX-ALMACEN/Documents;C:/Users/AUX-ALMACEN/Desktop;C:/Users/AUX-ALMACEN/Pictures',
 'C:/Users/AUX-ALMACEN/Documents/Archivos de Outlook', 4),

(3,  1, 5,    'SEMANAL', '06:45:00', 'ARCHIVO',
 'EQUIPO',
 'C:/Users/ARCHIVO/Documents;C:/Users/ARCHIVO/Desktop;C:/Users/ARCHIVO/Pictures',
 'C:/Users/ARCHIVO/Documents/Archivos de Outlook', 4),

(4,  1, 5,    'SEMANAL', '07:00:00', 'ARCHIVO-AUX',
 'EQUIPO',
 'C:/Users/ARCHIVOAUX/Documents;C:/Users/ARCHIVOAUX/Desktop;C:/Users/ARCHIVOAUX/Pictures',
 'C:/Users/ARCHIVOAUX/Documents/Archivos de Outlook', 4),

(5,  1, 2,    'SEMANAL', '09:00:00', 'ARL',
 'EQUIPO',
 'C:/Users/ARL/Documents;C:/Users/ARL/Desktop;C:/Users/ARL/Pictures;C:/Users/Public/Documents',
 'C:/Users/ARL/Documents/Archivos de Outlook', 4),

(6,  1, 2,    'SEMANAL', '07:00:00', 'COMPRAS-JEFE',
 'EQUIPO',
 'C:/Users/VICTORIA/Documents;C:/Users/VICTORIA/Desktop;C:/Users/VICTORIA/Pictures',
 'C:/Users/VICTORIA/Documents/Archivos de Outlook', 4),

(7,  1, 5,    'SEMANAL', '06:05:00', 'COMPRAS-AUX',
 'EQUIPO',
 'C:/Users/AUX-COMPRAS/Documents;C:/Users/AUX-COMPRAS/Desktop;C:/Users/AUX-COMPRAS/Pictures',
 'C:/Users/AUX-COMPRAS/Documents/Archivos de Outlook', 4),

(8,  1, 2,    'SEMANAL', '20:00:00', 'CONTAB-COMPARTIDA',
 'EQUIPO',
 'D:/',
 '', 4),

(9,  1, NULL, 'DIARIO',  '07:00:00', 'CONTAB-COMPARTIDA-DIARIO',
 'EQUIPO',
 'D:/Costos/Costos 2025;D:/Informe por pais - cliente/2026',
 '', 4),

(10, 1, NULL, 'DIARIO',  '14:30:00', 'CONTAB-JEFE',
 'EQUIPO',
 'C:/Users/JCONTABILIDAD/Documents;C:/Users/JCONTABILIDAD/Desktop;C:/Users/JCONTABILIDAD/Pictures',
 'C:/Users/JCONTABILIDAD/Documents/Archivos de Outlook;C:/Users/JCONTABILIDAD/Documents/COPIAS SIIGO', 4),

(11, 1, NULL, 'DIARIO',  '07:00:00', 'CONTAB-JEFE-DIARIO',
 'EQUIPO',
 'Documents/. Diana Lara/REVISION BALANCE/2026/Anexo Costos y Gastos 2026.xls;Documents/. Diana Lara/REVISION BALANCE/2026/Enero-Febrero/CYG 2026.xlsx;Documents/. Diana Lara/REVISION BALANCE/2025',
 '', 4),

(12, 1, NULL, 'DIARIO',  '01:30:00', 'CONTAB-SIIGO',
 'EQUIPO',
 'C:/SIIWIS',
 '', 4),

(13, 1, 3,    'SEMANAL', '07:40:00', 'CONTAB-TESORERIA',
 'EQUIPO',
 'C:/Users/TESORERIA/Documents;C:/Users/TESORERIA/Desktop;C:/Users/TESORERIA/Pictures',
 'C:/Users/TESORERIA/Documents/Archivos de Outlook', 4),

(14, 1, 1,    'SEMANAL', '06:20:00', 'CONTAB3',
 'EQUIPO',
 'C:/Users/CONTABI3/Documents;C:/Users/CONTABI3/Desktop;C:/Users/CONTABI3/Pictures',
 'C:/Users/CONTABI3/Documents/Archivos de Outlook', 4),

(15, 1, 2,    'SEMANAL', '14:00:00', 'CONTAB4',
 'EQUIPO',
 'C:/Users/CONTABI4/Documents;C:/Users/CONTABI4/Desktop;C:/Users/CONTABI4/Pictures',
 'C:/Users/CONTABI4/Documents/Archivo de Outlook', 4),

(16, 1, 4,    'SEMANAL', '11:30:00', 'CONTAB5',
 'EQUIPO',
 'C:/Users/CONTABI5/Documents;C:/Users/CONTABI5/Desktop;C:/Users/CONTABI5/Pictures',
 'C:/Users/CONTABI5/Documents/Archivos de Outlook', 4),

(17, 1, 2,    'SEMANAL', '10:20:00', 'CONTAB6',
 'EQUIPO',
 'C:/Users/CONTABI6/Documents;C:/Users/CONTABI6/Desktop;C:/Users/CONTABI6/Pictures',
 'C:/Users/CONTABI6/Documents/Archivos de Outlook', 4),

(18, 1, NULL, 'DIARIO',  '16:00:00', 'DESARROLLO-PROYECTO',
 'EQUIPO',
 'C:/Users/DESARROLLO/Documents/NetBeansProjects;C:/reportes;C:/proyectos;C:/nomina;C:/pagos',
 '', 4),

(19, 1, NULL, 'DIARIO',  '07:30:00', 'DIR-ADMINISTRAT',
 'EQUIPO',
 'C:/Users/ESPERANZA/Documents;C:/Users/ESPERANZA/Desktop;C:/Users/ESPERANZA/Pictures;C:/Users/Public/Documents',
 'C:/Users/ESPERANZA/Documents/Archivos de Outlook', 4),

(20, 1, NULL, 'DIARIO',  '07:00:00', 'DIR-ADMINISTRAT-DIARIO',
 'EQUIPO',
 'C:/Users/Public/Documents/Presupuestos y Ejecucion/Presupuesto 2026/CONSOLIDADO-2026.xlsx;C:/Users/Public/Documents/Presupuestos y Ejecucion/Estados Financieros',
 '', 4),

(21, 1, 4,    'SEMANAL', '08:30:00', 'DIR-POSTCO',
 'EQUIPO',
 'C:/Users/JAVIER/Documents;C:/Users/JAVIER/Desktop;C:/Users/JAVIER/Pictures',
 'C:/Users/JAVIER/Documents/Archivos de Outlook', 4),

(22, 1, 1,    'SEMANAL', '10:00:00', 'DR-RUBIO',
 'EQUIPO',
 'C:/Users/Dr Rubio/Documents;C:/Users/Dr Rubio/Desktop;C:/Users/Dr Rubio/Pictures;C:/Users/Dr Rubio/Documents',
 '', 4),

(23, 1, 1,    'SEMANAL', '10:30:00', 'DR-VALDERRAMA',
 'EQUIPO',
 'C:/Users/DR.VALDERRAMA/Documents;C:/Users/DR.VALDERRAMA/Desktop;C:/Users/DR.VALDERRAMA/Pictures',
 'C:/Users/DR.VALDERRAMA/Documents/Archivos de Outlook', 4),

(24, 1, 5,    'SEMANAL', '08:30:00', 'ESTADISTICA-CLAVEL',
 'EQUIPO',
 'C:/Users/ESTADISTICA CLAVEL/Documents;C:/Users/ESTADISTICA CLAVEL/Desktop;C:/Users/ESTADISTICA CLAVEL/Pictures',
 'C:/Users/ESTADISTICA CLAVEL/Documents/Archivos de Outlook', 4),

(25, 1, 6,    'SEMANAL', '07:30:00', 'ESTADISTICA-CLAVEL2',
 'EQUIPO',
 'C:/Users/ESTADISTICA CLAVEL2/Documents;C:/Users/ESTADISTICA CLAVEL2/Desktop;C:/Users/ESTADISTICA CLAVEL2/Pictures',
 'C:/Users/ESTADISTICA CLAVEL2/Documents/Archivos de Outlook', 4),

(26, 1, 6,    'SEMANAL', '08:00:00', 'ESTADISTICA-CLAVELAUX',
 'EQUIPO',
 'C:/Users/AUX-MIPE-CLAVEL/Documents;C:/Users/AUX-MIPE-CLAVEL/Desktop;C:/Users/AUX-MIPE-CLAVEL/Pictures',
 'C:/Users/AUX-MIPE-CLAVEL/Documents/Archivos de Outlook', 4),

(27, 1, 5,    'SEMANAL', '13:20:00', 'ESTADISTICA-ROSAS',
 'EQUIPO',
 'C:/Users/GUERRERO/Documents;C:/Users/GUERRERO/Desktop;C:/Users/GUERRERO/Pictures',
 'C:/Users/GUERRERO/Documents/Archivos de Outlook', 4),

(28, 1, 5,    'SEMANAL', '13:40:00', 'ESTADISTICA-ROSASPROD',
 'EQUIPO',
 'C:/Users/ROSAS-PROD/Documents;C:/Users/ROSAS-PROD/Desktop;C:/Users/ROSAS-PROD/Pictures',
 'C:/Users/ROSAS-PROD/Documents/Archivos de Outlook', 4),

(29, 1, 5,    'SEMANAL', '13:00:00', 'EXPORTACION-AUX',
 'EQUIPO',
 'C:/Users/EXPORTACIONES3/Documents;C:/Users/EXPORTACIONES3/Desktop;C:/Users/EXPORTACIONES3/Pictures',
 'C:/Users/EXPORTACIONES3/Documents/Archivos de Outlook', 4),

(30, 1, 1,    'SEMANAL', '02:05:00', 'EXPORTACION-JEFEE',
 'EQUIPO',
 'C:/Users/JEFE-EXPORTACION/Documents;C:/Users/JEFE-EXPORTACION/Desktop;C:/Users/JEFE-EXPORTACION/Pictures',
 'C:/Users/JEFE-EXPORTACION/Documents/Archivos de Outlook', 4),

(31, 1, 2,    'SEMANAL', '11:30:00', 'EXPORTACION-PAS',
 'EQUIPO',
 'C:/Users/PASANTE-EXPORTACION/Documents;C:/Users/PASANTE-EXPORTACION/Desktop;C:/Users/PASANTE-EXPORTACION/Pictures',
 'C:/Users/PASANTE-EXPORTACION/Documents/Archivos de Outlook', 4),

(32, 1, 1,    'SEMANAL', '13:30:00', 'FESAGA-AUX',
 'EQUIPO',
 'C:/Users/FESAGA/Documents;C:/Users/FESAGA/Desktop;C:/Users/FESAGA/Pictures',
 'C:/Users/FESAGA/Documents/Archivos de Outlook', 4),

(33, 1, 1,    'SEMANAL', '13:00:00', 'FESAGA-JEFE',
 'EQUIPO',
 'C:/Users/FESAGA PRINCIPAL/Documents;C:/Users/FESAGA PRINCIPAL/Desktop;C:/Users/FESAGA PRINCIPAL/Pictures',
 'C:/Users/FESAGA PRINCIPAL/Documents/Archivos de Outlook', 4),

(34, 1, NULL, 'DIARIO',  '06:30:00', 'GHUMANA-ATTRELOJ',
 'EQUIPO',
 'C:/Download',
 '', 4),

(35, 1, 2,    'SEMANAL', '10:00:00', 'GHUMANA-JPERSONAL',
 'EQUIPO',
 'C:/Users/JPERSONAL/Documents;C:/Users/JPERSONAL/Desktop;C:/Users/JPERSONAL/Pictures',
 'C:/Users/JPERSONAL/Documents/Archivos de Outlook', 4),

(36, 1, 2,    'SEMANAL', '11:00:00', 'GHUMANA-RELOJ',
 'EQUIPO',
 'C:/Users/CONTROL ASISTENCIA/Documents;C:/Users/CONTROL ASISTENCIA/Desktop;C:/Users/CONTROL ASISTENCIA/Pictures',
 'C:/Users/CONTROL ASISTENCIA/Documents/Archivos de Outlook', 4),

(37, 1, 2,    'MENSUAL', '09:30:00', 'GHUMANA-SECRE',
 'EQUIPO',
 'C:/Users/SECRETARIA-GH/Documents;C:/Users/SECRETARIA-GH/Desktop;C:/Users/SECRETARIA-GH/Pictures',
 'C:/Users/SECRETARIA-GH/Documents/Archivos de Outlook', 4),

(38, 1, 4,    'SEMANAL', '06:10:00', 'GHUMANA-SEGSOCIAL',
 'EQUIPO',
 'C:/Users/SEGURIDAD-SOCIAL/Documents;C:/Users/SEGURIDAD-SOCIAL/Desktop;C:/Users/SEGURIDAD-SOCIAL/Pictures',
 'C:/Users/SEGURIDAD-SOCIAL/Documents/Archivos de Outlook;C:/Users/SEGURIDAD-SOCIAL/Documents/.tmp.driveupload', 4),

 */