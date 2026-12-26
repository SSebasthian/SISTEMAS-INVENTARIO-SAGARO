package com.sistemas_inventario_backend.servicios;

import com.sistemas_inventario_backend.DTOs.Respuesta.AsignacionPorEmpleado;
import com.sistemas_inventario_backend.DTOs.Solicitud.AsignacionesSolicitud;
import com.sistemas_inventario_backend.DTOs.Respuesta.AsignacionesRespuesta;
import com.sistemas_inventario_backend.entidades.*;
import com.sistemas_inventario_backend.repositorios.*;
import com.sistemas_inventario_backend.seguridad.SeguridadClave;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DispositivoTecnologico_AsignacionesService {

    private final DispositivoTecnologico_AsignacionesRepository asignacionRepository;
    private final EmpleadoRepository empleadoRepository;
    private final AreaRepository areaRepository;
    private final EquipoDeComputoRepository equipoDeComputoRepository;
    private final DispositivoMovilRepository dispositivoMovilRepository;
    private final ImpresoraRepository impresoraRepository;
    private final CatalogoRepository catalogoRepository;
    private final DispositivoTecnologico_TipoRepository tipoRepository;
    private final EquipoDeComputo_DetalleRepository detalleRepository;
    private final SoftwareService softwareService;
    private final Backup_InformacionService backupInformacionService;
    private final EquipoDeComputo_DetalleService detalleService;
    private final IPRepository ipRepository;
    private final DispositivoMovil_DetalleRepository detalleMovilRepository;
    private final LineaTelefonicaRepository lineaTelefonicaRepository;
    private final RecursoAsignadoService recursoAsignadoService;


    // Inyectar servicio de backup
    private final EquipoDeComputo_BackupService equipoDeComputoBackupService;
    private final EquipoDeComputo_SoftwareService equipoDeComputoSoftwareService;


    // ========== ASIGNAR ==========

    @Transactional
    public AsignacionesRespuesta asignar(AsignacionesSolicitud solicitud) {
        validarExistenciaActivo(solicitud.getCatalogoCodigo(), solicitud.getSerialActivo());

        Catalogo catalogo = catalogoRepository.findById(solicitud.getCatalogoCodigo())
                .orElseThrow(() -> new RuntimeException("Catalogo no valido"));

        DispositivoTecnologico_Tipo tipo = null;
        if (solicitud.getTipoCodigo() != null) {
            tipo = tipoRepository.findById(solicitud.getTipoCodigo())
                    .orElseThrow(() -> new RuntimeException("Tipo no valido"));
        }

        if (asignacionRepository.existsBySerialActivoAndActivoTrue(solicitud.getSerialActivo())) {
            throw new RuntimeException("El serial ya esta asignado activamente");
        }

        DispositivoTecnologico_Asignaciones asignacion = new DispositivoTecnologico_Asignaciones();
        asignacion.setCatalogo(catalogo);
        asignacion.setTipo(tipo);
        asignacion.setSerialActivo(solicitud.getSerialActivo());
        asignacion.setFechaAsignacion(solicitud.getFechaAsignacion() != null ?
                solicitud.getFechaAsignacion() : LocalDate.now());
        asignacion.setObservaciones(solicitud.getObservaciones());
        asignacion.setActivo(true);

        // SIEMPRE guardar el area
        if (solicitud.getAreaCodigo() != null) {
            Area area = areaRepository.findById(solicitud.getAreaCodigo())
                    .orElseThrow(() -> new RuntimeException("Area no encontrada"));
            asignacion.setArea(area);
        } else {
            throw new RuntimeException("El area es requerida para la asignacion");
        }

        // Guardar empleado si existe (puede ser null)
        if (solicitud.getEmpleadoCedula() != null && !solicitud.getEmpleadoCedula().isEmpty()) {
            Empleado empleado = empleadoRepository.findById(solicitud.getEmpleadoCedula())
                    .orElseThrow(() -> new RuntimeException("Empleado no encontrado"));
            asignacion.setEmpleado(empleado);
        } else {
            asignacion.setEmpleado(null);
        }

        DispositivoTecnologico_Asignaciones guardada = asignacionRepository.save(asignacion);

        // Si viene detalle, guardarlo asociado a la asignacion

        // ========== DETALLE EQUIPO (catalogo 1) ==========

        if (solicitud.getDetalle() != null) {
            EquipoDeComputo_Detalle detalle = solicitud.getDetalle();
            detalle.setAsignacion(guardada);
            detalle.setEquipo(equipoDeComputoRepository.findById(guardada.getSerialActivo()).orElse(null));
            detalle.setActivo(true);

            // Pasar la IP y el tipoCodigo
            Integer ipNumero = solicitud.getIp();
            Long tipoCodigo = solicitud.getTipoCodigo();

            detalleService.guardar(guardada.getSerialActivo(), detalle, ipNumero, tipoCodigo);
        }


        // ========== DETALLE DISPOSITIVO MOVIL (catalogo 2) ==========
        if (catalogo.getCodigo() == 2L && solicitud.getDetalleMovil() != null) {

            AsignacionesSolicitud.DispositivoMovilDetalle dm = solicitud.getDetalleMovil();

            DispositivoMovil movil = dispositivoMovilRepository
                    .findById(guardada.getSerialActivo())
                    .orElseThrow(() -> new RuntimeException(
                            "Dispositivo movil no encontrado: " + guardada.getSerialActivo()));

            LineaTelefonica linea = null;
            if (dm.getNumeroTelefonico() != null && !dm.getNumeroTelefonico().isBlank()) {
                linea = lineaTelefonicaRepository.findByNumero(dm.getNumeroTelefonico())
                        .orElseThrow(() -> new RuntimeException(
                                "Linea telefonica no encontrada: " + dm.getNumeroTelefonico()));
            }

            DispositivoMovil_Detalle detalleMovil = new DispositivoMovil_Detalle();
            detalleMovil.setAsignacion(guardada);
            detalleMovil.setDispositivoMovil(movil);
            detalleMovil.setLineaTelefonica(linea);
            detalleMovil.setActivo(true);
            detalleMovil.setEntregadoConCargador(Boolean.TRUE.equals(dm.getEntregadoConCargador()));
            detalleMovil.setEntregadoConForro(Boolean.TRUE.equals(dm.getEntregadoConForro()));
            detalleMovil.setEntregadoConVidrioTemplado(Boolean.TRUE.equals(dm.getEntregadoConVidrioTemplado()));

            detalleMovilRepository.save(detalleMovil);


            // ========== REGISTRAR LA LINEA EN recurso_asignado ==========
            if (linea != null && guardada.getEmpleado() != null) {
                recursoAsignadoService.asignar(
                        guardada.getEmpleado().getCedula(),
                        linea.getRecurso().getNombre(),          // "TELEFONO" (viene de la LineaTelefonica)
                        linea.getCodigo(),                       // recursoCodigoAsignado
                        linea.getRecursoTipo().getCodigo(),      // recursoTipo
                        guardada.getFechaAsignacion(),
                        "Asignado con el móvil " + guardada.getSerialActivo()
                );
            }
        }


        // Guardar backups si vienen en la solicitud
        if (solicitud.getBackups() != null && !solicitud.getBackups().isEmpty()) {
            for (AsignacionesSolicitud.BackupAsignacion b : solicitud.getBackups()) {
                equipoDeComputoBackupService.guardarBackup(
                        guardada.getSerialActivo(),
                        b.getBackupInformacionCodigo(),
                        guardada.getConsecutivo(),
                        b.getCorreoCodigo()
                );
            }
        }

        // Crear backup_informacion y luego guardar en equipodecomputo_backup
        if (solicitud.getCorreosConBackup() != null && !solicitud.getCorreosConBackup().isEmpty()) {
            for (AsignacionesSolicitud.CorreoConBackup cb : solicitud.getCorreosConBackup()) {
                AsignacionesSolicitud.BackupData bd = cb.getBackupData();

                // 1. Verificar si ya existe una configuracion igual
                Backup_Informacion existente = null;
                try {
                    List<String> ubis = bd.getUbicaciones() != null ? bd.getUbicaciones() : java.util.Collections.emptyList();
                    List<String> ubisExc = bd.getUbicacionesExcluidas() != null ? bd.getUbicacionesExcluidas() : java.util.Collections.emptyList();

                    existente = backupInformacionService.buscarPorCriterios(
                            bd.getNombre(),
                            bd.getFrecuencia(),
                            ubis.isEmpty() ? null : String.join(";", ubis),
                            ubisExc.isEmpty() ? null : String.join(";", ubisExc),
                            bd.getDia(),
                            bd.getHora() != null && !bd.getHora().isEmpty()
                                    ? java.time.LocalTime.parse(bd.getHora())
                                    : null,
                            bd.getBackupCodigo(),
                            bd.getTipo()
                    );
                    System.out.println("buscarPorCriterios → encontrado=" + (existente != null ? existente.getCodigo() : "null"));
                } catch (Exception e) {
                    System.out.println("Error buscando backup existente (se creara nuevo): " + e.getMessage());
                }

                Long backupInfoCodigo;
                if (existente != null) {
                    // REUTILIZAR el existente
                    backupInfoCodigo = existente.getCodigo();
                } else {
                    // CREAR NUEVO
                    Software software = softwareService.obtenerPorCodigo(bd.getBackupCodigo());
                    Backup_Informacion backupInfo = new Backup_Informacion();
                    backupInfo.setNombre(bd.getNombre());
                    backupInfo.setFrecuencia(bd.getFrecuencia());
                    backupInfo.setUbicacion(String.join(";", bd.getUbicaciones()));
                    backupInfo.setUbicacionExcluida(String.join(";", bd.getUbicacionesExcluidas()));
                    backupInfo.setDia(bd.getDia());
                    backupInfo.setSoftware(software);
                    backupInfo.setActivo(true);
                    backupInfo.setTipo(bd.getTipo());
                    if (bd.getHora() != null && !bd.getHora().isEmpty()) {
                        backupInfo.setHora(java.time.LocalTime.parse(bd.getHora()));
                    }
                    Backup_Informacion nueva = backupInformacionService.guardar(backupInfo);
                    backupInfoCodigo = nueva.getCodigo();
                    System.out.println("backup_informacion creado codigo=" + backupInfoCodigo + ", tipo=" + bd.getTipo());
                }

                // Guardar relacion en equipodecomputo_backup (reutiliza el codigo)
                equipoDeComputoBackupService.guardarBackup(
                        guardada.getSerialActivo(),
                        backupInfoCodigo,
                        guardada.getConsecutivo(),
                        cb.getCorreoCodigo()
                );
            }
        }

        if (solicitud.getSoftwares() != null && !solicitud.getSoftwares().isEmpty()) {
            for (AsignacionesSolicitud.SoftwareAsignacion sa : solicitud.getSoftwares()) {
                equipoDeComputoSoftwareService.asignarSoftware(
                        guardada.getSerialActivo(),
                        sa.getSoftwareCodigo(),
                        guardada.getConsecutivo(),
                        sa.getPoliticaCodigo()
                );
            }
        }

        return convertirADTO(guardada);
    }

    // ========== DEVOLVER ==========
    @Transactional
    public void devolver(Long asignacionId, LocalDate fechaDevolucion, String observacionesDevolucion) {
        DispositivoTecnologico_Asignaciones asignacion = asignacionRepository.findById(asignacionId)
                .orElseThrow(() -> new RuntimeException("Asignacion no encontrada con ID: " + asignacionId));

        asignacion.setActivo(false);
        asignacion.setFechaDevolucion(fechaDevolucion != null ? fechaDevolucion : LocalDate.now());

        // Concatenar con las observaciones previas para conservar el historico
        if (observacionesDevolucion != null && !observacionesDevolucion.isEmpty()) {
            String previas = asignacion.getObservaciones();
            if (previas != null && !previas.trim().isEmpty()) {
                asignacion.setObservaciones(previas + " | " + observacionesDevolucion);
            } else {
                asignacion.setObservaciones(observacionesDevolucion);
            }
        }

        // Desactivar detalle y liberar IP
        EquipoDeComputo_Detalle detalle = detalleRepository.findByAsignacionConsecutivo(asignacionId).orElse(null);
        if (detalle != null) {
            detalle.setActivo(false);
            if (detalle.getIp() != null) {
                IP ip = detalle.getIp();
                ip.setActivo(false);
                ip.setCatalogoCodigo(1L);
                ip.setDispositivoTipoCodigo(null);
                ipRepository.save(ip);
                detalle.setIp(null);
            }
            detalleRepository.save(detalle);
        }

        // Si tiene detalle de movil, desactivarlo
        detalleMovilRepository.findByAsignacionConsecutivo(asignacionId).ifPresent(d -> {
            d.setActivo(false);
            detalleMovilRepository.save(d);

            // Liberar la linea telefonica en recurso_asignado
            if (d.getLineaTelefonica() != null) {
                recursoAsignadoService.liberarPorRecursoYCodigo(
                        d.getLineaTelefonica().getRecurso().getCodigo(),
                        d.getLineaTelefonica().getCodigo().toString()
                );
            }
        });

        // Desactivar todos los backups de esta asignacion
        equipoDeComputoBackupService.desactivarBackupsPorAsignacion(asignacionId);

        // Desactivar todos los software de esta asignacion
        equipoDeComputoSoftwareService.desactivarSoftwarePorAsignacion(asignacionId);


        asignacionRepository.save(asignacion);
    }

    // ========== CONSULTAS ==========
    public boolean estaAsignado(String serialActivo) {
        return asignacionRepository.existsBySerialActivoAndActivoTrue(serialActivo);
    }

    public AsignacionesRespuesta obtenerAsignacionActual(String serialActivo) {
        DispositivoTecnologico_Asignaciones asignacion = asignacionRepository.findFirstBySerialActivoAndActivoTrue(serialActivo);
        return asignacion != null ? convertirADTO(asignacion) : null;
    }

    public List<AsignacionesRespuesta> obtenerHistorialCompleto(String serialActivo) {
        return asignacionRepository.findBySerialActivoOrderByFechaAsignacionDesc(serialActivo)
                .stream()
                .map(this::convertirADTO)
                .collect(Collectors.toList());
    }

    public List<AsignacionesRespuesta> obtenerAsignacionesPorEmpleado(String cedula) {
        return asignacionRepository.findByEmpleadoCedulaOrderByFechaAsignacionDesc(cedula)
                .stream()
                .map(this::convertirADTO)
                .collect(Collectors.toList());
    }


    public DispositivoTecnologico_Asignaciones obtenerPorConsecutivo(Long consecutivo) {
        return asignacionRepository.findById(consecutivo)
                .orElseThrow(() -> new RuntimeException("Asignacion no encontrada con consecutivo: " + consecutivo));
    }


    // ========== METODOS PRIVADOS ==========
    private void validarExistenciaActivo(Long catalogoCodigo, String serial) {
        if (catalogoCodigo == 1L) { // EQUIPO DE COMPUTO
            if (!equipoDeComputoRepository.existsById(serial))
                throw new RuntimeException("El equipo de computo con serial " + serial + " no existe");
        } else if (catalogoCodigo == 2L) { // DISPOSITIVO MOVIL
            if (!dispositivoMovilRepository.existsById(serial))
                throw new RuntimeException("El dispositivo movil con serial " + serial + " no existe");
        } else if (catalogoCodigo == 3L) { // IMPRESORA
            if (!impresoraRepository.existsById(serial))
                throw new RuntimeException("La impresora con serial " + serial + " no existe");
        } else {
            throw new RuntimeException("Catalogo no valido: " + catalogoCodigo);
        }
    }

    private AsignacionesRespuesta convertirADTO(DispositivoTecnologico_Asignaciones a) {
        AsignacionesRespuesta dto = new AsignacionesRespuesta();
        dto.setConsecutivo(a.getConsecutivo());
        dto.setCatalogoCodigo(a.getCatalogo().getCodigo());
        dto.setCatalogoNombre(a.getCatalogo().getNombre());
        dto.setSerialActivo(a.getSerialActivo());
        dto.setFechaAsignacion(a.getFechaAsignacion());
        dto.setFechaDevolucion(a.getFechaDevolucion());
        dto.setObservaciones(a.getObservaciones());
        dto.setActivo(a.getActivo());

        if (a.getTipo() != null) {
            dto.setTipoCodigo(a.getTipo().getCodigo());
            dto.setTipoDescripcion(a.getTipo().getDescripcion());
        }

        if (a.getEmpleado() != null) {
            dto.setEmpleadoCedula(a.getEmpleado().getCedula());
            dto.setEmpleadoNombre(a.getEmpleado().getNombre());
            dto.setEmpleadoApellido(a.getEmpleado().getApellido());
        }

        if (a.getArea() != null) {
            dto.setAreaCodigo(a.getArea().getCodigo());
            dto.setAreaDescripcion(a.getArea().getDescripcion());
        }

        return dto;
    }

    // OBTENER ASIGNACIONES POR EMPLEADO CON DETALLE
    public List<AsignacionPorEmpleado> obtenerAsignacionesPorEmpleadoConDetalle(String cedula) {
        List<DispositivoTecnologico_Asignaciones> asignaciones = asignacionRepository.findByEmpleadoCedulaAndActivoTrue(cedula);

        return asignaciones.stream().map(a -> {
            AsignacionPorEmpleado dto = new AsignacionPorEmpleado();
            dto.setAsignacionId(a.getConsecutivo());
            dto.setCatalogoCodigo(a.getCatalogo().getCodigo());
            dto.setCatalogoNombre(a.getCatalogo().getNombre());
            dto.setSerialActivo(a.getSerialActivo());
            dto.setFechaAsignacion(a.getFechaAsignacion());

            if (a.getTipo() != null) {
                dto.setTipoDescripcion(a.getTipo().getDescripcion());
            }

            // Obtener marca y modelo segun el catalogo
            if (a.getCatalogo().getCodigo() == 1L) { // Equipo
                equipoDeComputoRepository.findById(a.getSerialActivo()).ifPresent(eq -> {
                    if (eq.getMarca() != null) dto.setMarca(eq.getMarca().getDescripcion());
                    if (eq.getModelo() != null) dto.setModelo(eq.getModelo().getDescripcion());
                });
            } else if (a.getCatalogo().getCodigo() == 2L) { // Movil
                dispositivoMovilRepository.findById(a.getSerialActivo()).ifPresent(dm -> {
                    if (dm.getMarca() != null) dto.setMarca(dm.getMarca().getDescripcion());
                    if (dm.getModelo() != null) dto.setModelo(dm.getModelo().getDescripcion());
                });
            } else if (a.getCatalogo().getCodigo() == 3L) { // Impresora
                impresoraRepository.findById(a.getSerialActivo()).ifPresent(imp -> {
                    if (imp.getMarca() != null) dto.setMarca(imp.getMarca().getDescripcion());
                    if (imp.getModelo() != null) dto.setModelo(imp.getModelo().getDescripcion());
                });
            }

            return dto;
        }).collect(Collectors.toList());
    }


    //ACTUALIZAR DETALLE EQUIPO ASIGNACION

    @Transactional
    public void actualizarDetalleEquipo(String serial, EquipoDeComputo_Detalle nuevoDetalle, Integer ipNumero) {
        // 1. Obtener asignacion activa
        DispositivoTecnologico_Asignaciones asignacion = asignacionRepository
                .findFirstBySerialActivoAndActivoTrue(serial);
        if (asignacion == null) {
            throw new RuntimeException("El equipo no tiene una asignacion activa");
        }

        // 2. Obtener el detalle actual
        EquipoDeComputo_Detalle detalle = detalleRepository
                .findByAsignacionConsecutivo(asignacion.getConsecutivo())
                .orElseThrow(() -> new RuntimeException("No se encontro detalle para esta asignacion"));

        // 3. Actualizar campos del detalle (con cifrado de claves)
        if (nuevoDetalle.getNombreEquipo() != null) {
            detalle.setNombreEquipo(nuevoDetalle.getNombreEquipo());
        }
        if (nuevoDetalle.getNombreUsuario() != null) {
            detalle.setNombreUsuario(nuevoDetalle.getNombreUsuario());
        }
        if (nuevoDetalle.getClaveUsuario() != null) {
            String clavePlana = nuevoDetalle.getClaveUsuario();
            if (clavePlana.isEmpty()) {
                detalle.setClaveUsuario(null);
            } else {
                try {
                    detalle.setClaveUsuario(SeguridadClave.encrypt(clavePlana));
                } catch (Exception e) {
                    throw new RuntimeException("Error al cifrar la clave de usuario: " + e.getMessage(), e);
                }
            }
        }
        if (nuevoDetalle.getNombreUsuarioAdministrador() != null) {
            detalle.setNombreUsuarioAdministrador(nuevoDetalle.getNombreUsuarioAdministrador());
        }
        if (nuevoDetalle.getClaveUsuarioAdministrador() != null) {
            String clavePlana = nuevoDetalle.getClaveUsuarioAdministrador();
            if (clavePlana.isEmpty()) {
                detalle.setClaveUsuarioAdministrador(null);
            } else {
                try {
                    detalle.setClaveUsuarioAdministrador(SeguridadClave.encrypt(clavePlana));
                } catch (Exception e) {
                    throw new RuntimeException("Error al cifrar la clave de administrador: " + e.getMessage(), e);
                }
            }
        }
        if (nuevoDetalle.getNombreUsuarioAdicional() != null) {
            detalle.setNombreUsuarioAdicional(nuevoDetalle.getNombreUsuarioAdicional());
        }
        if (nuevoDetalle.getClaveUsuarioAdicional() != null) {
            String clavePlana = nuevoDetalle.getClaveUsuarioAdicional();
            if (clavePlana.isEmpty()) {
                detalle.setClaveUsuarioAdicional(null);
            } else {
                try {
                    detalle.setClaveUsuarioAdicional(SeguridadClave.encrypt(clavePlana));
                } catch (Exception e) {
                    throw new RuntimeException("Error al cifrar la clave adicional: " + e.getMessage(), e);
                }
            }
        }

        // 4. Manejar la IP
        if (ipNumero != null) {
            // Buscar la IP solicitada
            IP nuevaIp = ipRepository.findById(ipNumero)
                    .orElseThrow(() -> new RuntimeException("IP no encontrada: " + ipNumero));

            // Validar que la IP este disponible (si no es la misma que ya tiene)
            if (detalle.getIp() == null || !detalle.getIp().getIp().equals(ipNumero)) {
                // Liberar IP anterior si existe
                if (detalle.getIp() != null) {
                    IP ipAnterior = detalle.getIp();
                    ipAnterior.setActivo(false);
                    ipAnterior.setCatalogoCodigo(1L);
                    ipAnterior.setDispositivoTipoCodigo(null);
                    ipRepository.save(ipAnterior);
                }

                // Verificar que la nueva IP no este ocupada por otro equipo
                if (nuevaIp.getActivo()) {
                    throw new RuntimeException("La IP " + ipNumero + " ya esta ocupada");
                }

                // Asignar la nueva IP al detalle
                detalle.setIp(nuevaIp);
                // Marcar IP como ocupada
                nuevaIp.setActivo(true);
                nuevaIp.setCatalogoCodigo(1L);
                nuevaIp.setDispositivoTipoCodigo(asignacion.getTipo() != null ? asignacion.getTipo().getCodigo() : null);
                ipRepository.save(nuevaIp);
            }
        } else {
            // Si se envía ip = null, liberar la IP actual (opcional)
            if (detalle.getIp() != null) {
                IP ipActual = detalle.getIp();
                ipActual.setActivo(false);
                ipActual.setCatalogoCodigo(1L);
                ipActual.setDispositivoTipoCodigo(null);
                ipRepository.save(ipActual);
                detalle.setIp(null);
            }
        }

        // 5. Guardar el detalle actualizado
        detalleRepository.save(detalle);
    }


}
