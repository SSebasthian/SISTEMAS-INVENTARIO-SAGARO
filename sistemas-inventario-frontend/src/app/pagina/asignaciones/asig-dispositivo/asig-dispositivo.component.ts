import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { firstValueFrom } from 'rxjs';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AreaLlamarDatos } from '../../../arquitectura/interface/LlamarDatos/AreaRespuesta.interface';
import { EmpleadoLlamarDatos } from '../../../arquitectura/interface/LlamarDatos/EmpleadoRespuesta.interface';
import { ConsultarEmpleadoService } from '../../../arquitectura/servicio/consulta/ConsultarEmpleado.service';
import { ConsultarAsignacionesService } from '../../../arquitectura/servicio/consulta/ConsultarAsignaciones.service';
import { RegistrarAsignacionesService } from '../../../arquitectura/servicio/registro/RegistrarAsignaciones.service';
import { A11yModule } from "@angular/cdk/a11y";
import { NotificacionSnackbarService } from '../../../arquitectura/servicio/notificacion/notificacion-snackbar.service';
import { ConsultarLineaTelefonicaService } from '../../../arquitectura/servicio/consulta/ConsultarLineaTelefonica.service';
import { LineaTelefonicaLlamarDatos } from './../../../arquitectura/interface/LlamarDatos/LineaTelefonicaRespuesta';
import { ConsultarSoftwareService } from '../../../arquitectura/servicio/consulta/ConsultarSoftware.service';
import { ConsultarCorreoService } from '../../../arquitectura/servicio/consulta/ConsultarCorreo.service';
import { ConsultarDispositivoService } from '../../../arquitectura/servicio/consulta/ConsultarDispositivo.service';


@Component({
  selector: 'app-asig-dispositivo',
  imports: [CommonModule, FormsModule, MatIconModule, A11yModule],
  templateUrl: './asig-dispositivo.component.html',
  styleUrl: './asig-dispositivo.component.css'
})
export class AsigDispositivoComponent {

  // ==================== PROPIEDADES ====================
  dispositivo: any;
  yaAsignada: boolean = false;
  esReasignacion: boolean = false;
  mostrarDevolucion: boolean = false;
  errorFechaDevolucion: boolean = false;
  pasoActual: number = 1;
  paso: number = 1;
  totalPasos: number = 3;

  // Fechas
  fechaAsignacion: string = new Date().toISOString().split('T')[0];
  fechaDevolucion: string = '';

  // Textos
  observaciones: string = '';
  observacionesOriginal: string = '';
  detalleDevolucion: string = '';

  // Empleados
  empleados: EmpleadoLlamarDatos[] = [];
  empleadosFiltrados: EmpleadoLlamarDatos[] = [];
  busquedaEmpleado: string = '';
  empleadoSeleccionado: EmpleadoLlamarDatos | null = null;

  // Imagen
  imagenModeloSeleccionado: SafeResourceUrl = '';


  // ==================== DETALLE MOVIL ====================
  lineasDisponibles: LineaTelefonicaLlamarDatos[] = [];
  numeroTelefonico: string = '';
  lineaSeleccionada: LineaTelefonicaLlamarDatos | null = null;
  numeroLineaCodigo: number | null = null;
  entregadoConCargador: boolean = false;
  entregadoConForro: boolean = false;
  entregadoConVidrioTemplado: boolean = false;


  // ==================== MODAL NUMERO TELEFONICO ====================
  mostrarModalNumero: boolean = false;
  busquedaNumeroModal: string = '';
  lineasFiltradasModal: LineaTelefonicaLlamarDatos[] = [];
  numeroSeleccionadoTemporal: string | null = null;

  softwareTipo2List: any[] = [];
  softwareTipo2Seleccionados: any[] = [];


  // ==================== CORREO CORPORATIVO ====================
  correosList: any[] = [];
  correosFormulario: any[] = [];
  correosExistentes: any[] = [];  // si ya viene en recurso_asignado
  cargandoCorreo: boolean = false;
  errorCorreos: boolean = false;

  // Panel overlay (igual que en equipo)
  panelActivo: boolean = false;
  panelTipo: string = '';
  panelCorreo: any = { correoCodigo: null };
  mostrarFormularioCorreo: boolean = false;

  errorNumeroTelefonico: boolean = false;
  numeroTelefonoNoAplica: boolean = false;
  errorAccesorios: boolean = false;
  errorSoftwareObligatorio: boolean = false;

  modoEdicionDetalle: boolean = false;
  private snapshotEdicionDetalle: any = null;
  private snapshotSoftwareMovil: any[] = [];
  modoAgregarSoftwareMovil: boolean = false;
  modoEliminarSoftwareMovil: boolean = false;
  mostrarModalEliminarSoftware: boolean = false;
  softwareAEliminar: any = null;
  modoEditarCorreoYaAsignada: boolean = false;
  private correosSnapshotYaAsignada: any[] | null = null;


  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private dialogRef: MatDialogRef<AsigDispositivoComponent>,
    private empleadoService: ConsultarEmpleadoService,
    private consultarAsignacionesService: ConsultarAsignacionesService,
    private registrarAsignacionesService: RegistrarAsignacionesService,
    private lineaTelefonicaService: ConsultarLineaTelefonicaService,
    private notificacionSnackbarService: NotificacionSnackbarService,
    private sanitizer: DomSanitizer,
    private consultarSoftwareService: ConsultarSoftwareService,
    private consultarCorreoService: ConsultarCorreoService,
    private consultarDispositivoService: ConsultarDispositivoService

  ) {
    this.dispositivo = data.dispositivo;

    // Verificar si ya esta asignada
    this.yaAsignada = this.dispositivo.asignado === true;
    if (this.yaAsignada) {
      let obs = this.dispositivo.observaciones || '';
      this.observacionesOriginal = obs.replace(/^ASIGNACION:\s*/, '');

      this.cargarAccesoriosDesdeDetalle();

      const cedula = this.dispositivo.empleadoCedula || this.dispositivo.asignadoCedula;
      if (cedula) {
        this.cargarCorreoDelEmpleado(cedula);
        this.cargarDetalleAsignado(cedula);
      }

      this.cargarSoftwareMovilAsignado(this.dispositivo.serial);
    }

    this.cargarEmpleados();
    this.cargarImagenModelo();
    this.cargarLineasDisponibles();
    this.cargarSoftwareTipo2();
  }



  // ==================== CARGA DE DATOS ====================

  cargarEmpleados(): void {
    this.empleadoService.listarEmpleadosActivos().subscribe({
      next: (data) => {
        this.empleados = data;
        this.empleadosFiltrados = data;
      },
      error: (err) => {
        console.error('Error al cargar empleados:', err);
      }
    });
  }

  cargarImagenModelo(): void {
    if (this.dispositivo?.modelo?.rutaImagen) {
      let urlLimpia = this.dispositivo.modelo.rutaImagen.split('&token=')[0];
      this.imagenModeloSeleccionado = this.sanitizer.bypassSecurityTrustResourceUrl(urlLimpia);
    } else {
      this.imagenModeloSeleccionado = '';
    }
  }

  cargarLineasDisponibles(): void {
    const recursoTipoCodigo = this.dispositivo?.tipo?.codigo;

    this.lineaTelefonicaService.listarConEstado(recursoTipoCodigo).subscribe({
      next: (data) => {
        this.lineasDisponibles = data || [];

        // Si es nueva asignacion y NO es celular → preseleccionar NO APLICA
        if (!this.yaAsignada && !this.esCelularOTelefono) {
          this.aplicarNoAplicaTelefono();
        }
      },
      error: (err) => {
        console.error('Error:', err);
        this.lineasDisponibles = [];
      }
    });
  }

  cargarSoftwareTipo2(): void {
    this.consultarSoftwareService.listarPorCatalogo(2).subscribe({
      next: (data) => {
        this.softwareTipo2List = data || [];
        this.errorSoftwareObligatorio = false;
      },
      error: (err) => {
        console.error('Error al cargar software android:', err);
        this.softwareTipo2List = [];
      }
    });

  }


  seleccionarSoftwareTipo2(sw: any): void {
    const idx = this.softwareTipo2Seleccionados.findIndex(
      s => Number(s.codigo) === Number(sw.codigo)
    );
    if (idx !== -1) {
      this.softwareTipo2Seleccionados.splice(idx, 1);
    } else {
      this.softwareTipo2Seleccionados.push(sw);
    }

    if (this.noAplicaSeleccionado) {
      this.errorCorreos = false;
    }


    if (this.softwareObligatorios.every(s => this.estaSeleccionadoTipo2(s))) {
      this.errorSoftwareObligatorio = false;
    }
  }

  estaSeleccionadoTipo2(sw: any): boolean {
    return this.softwareTipo2Seleccionados.some(
      s => Number(s.codigo) === Number(sw.codigo)
    );
  }


  cargarCorreoDelEmpleado(cedula: string): void {
    this.cargandoCorreo = true;
    this.errorCorreos = false;
    this.correosExistentes = [];
    this.correosFormulario = [];

    this.registrarAsignacionesService.listarRecursosPorEmpleado(cedula).subscribe({
      next: (recursos) => {
        const correos = (recursos || []).filter(
          (r: any) => r.recursoNombre === 'CORREO' && r.activo === true
        );

        this.correosExistentes = correos.map((r: any) => {
          const direccion = r.descripcionRecurso || 'Correo Asignado';
          const esNoAplica = direccion.toUpperCase().includes('NO APLICA');
          return {
            correoCodigo: Number(r.recursoCodigoAsignado),
            direccion,
            numeroRecurso: r.numero,
            configurado: esNoAplica ? true : !!r.configuradoMovil,
            esNoAplica,
            recursoTipoId: r.recursoTipoCodigo ? Number(r.recursoTipoCodigo) : null
          };
        })

        this.correosFormulario = [...this.correosExistentes];
        this.cargandoCorreo = false;
      },
      error: (err) => {
        console.error('Error al cargar correo del empleado:', err);
        this.cargandoCorreo = false;
      }
    });
  }

  cargarAccesoriosDesdeDetalle(): void {
    const serial = this.dispositivo?.serial;
    if (!serial) return;

    this.consultarDispositivoService.obtenerDetalleMovil(serial).subscribe({
      next: (detalle) => {
        // Si el backend devuelve { message: "Sin detalle registrado" }
        if (!detalle || detalle.numero === undefined || detalle.numero === null) {
          console.warn('Sin detalle movil para el serial:', serial);
          return;
        }

        // ─── Accesorios ───
        this.entregadoConCargador = !!detalle.entregadoConCargador;
        this.entregadoConForro = !!detalle.entregadoConForro;
        this.entregadoConVidrioTemplado = !!detalle.entregadoConVidrioTemplado;

        // ─── Linea telefonica (bonus del endpoint) ───
        if (detalle.lineaTelefonicaCodigo) {
          this.numeroLineaCodigo = Number(detalle.lineaTelefonicaCodigo);
        }
        if (detalle.lineaTelefonicaNumero) {
          this.numeroTelefonico = detalle.lineaTelefonicaOperador
            ? `${detalle.lineaTelefonicaNumero} - ${detalle.lineaTelefonicaOperador}`
            : detalle.lineaTelefonicaNumero;
        }
      },
      error: (err) => {
        console.error('Error cargando detalle movil:', err);
      }
    });
  }


  cargarSoftwareMovilAsignado(serial: string): void {
    if (!serial) return;

    this.consultarDispositivoService.obtenerSoftwareMovil(serial).subscribe({
      next: (data) => {
        const lista = data || [];
        this.softwareTipo2Seleccionados = lista.map((sw: any) => ({
          codigo: Number(sw.softwareCodigo),
          nombre: sw.nombreSoftware,
          rutaImagen: sw.rutaImagen,
          tipoCodigo: sw.tipoCodigo,
          tipoSoftware: sw.tipoSoftware
        }));
      },
      error: (err) => {
        console.error('Error cargando software del movil:', err);
        this.softwareTipo2Seleccionados = [];
      }
    });
  }


  private correosSnapshot: { [numero: number]: boolean } = {};


  abrirPanelCorreo(): void {
    this.panelActivo = true;
    this.panelTipo = 'correo';
    this.panelCorreo = { correoCodigo: null };
    this.mostrarFormularioCorreo = false;
    this.modoEditarCorreoYaAsignada = false;
    this.correosSnapshotYaAsignada = null;

    this.correosFormulario = this.correosFormulario.map(c => {
      if (!this.esCorreoExistente(c)) return c;
      const ref = this.correosExistentes.find(
        e => Number(e.correoCodigo) === Number(c.correoCodigo)
      );
      return { ...c, configurado: ref?.configurado ?? c.configurado };
    });

    this.correosSnapshot = {};
    this.correosExistentes.forEach(c => {
      if (c.numeroRecurso) {
        this.correosSnapshot[Number(c.numeroRecurso)] = !!c.configurado;
      }
    });

    if (this.correosList.length === 0) {
      this.consultarCorreoService.listarDisponibles().subscribe({
        next: (data) => {
          this.correosList = (data || []).map((c: any) => ({
            ...c,
            codigo: Number(c.codigo),
            recursoTipoId: c.recursoTipo?.codigo
              ? Number(c.recursoTipo.codigo)
              : (c.recursoTipoCodigo ? Number(c.recursoTipoCodigo) : null)
          }));
        },
        error: (err) => {
          console.error('Error al cargar correos disponibles:', err);
          this.correosList = [];
        }
      });
    }
  }

  cerrarPanel(): void {
    this.panelActivo = false;
    this.panelTipo = '';
    this.panelCorreo = { correoCodigo: null };
    this.mostrarFormularioCorreo = false;
    this.correosSnapshot = {};
    this.modoEditarCorreoYaAsignada = false;
    this.correosSnapshotYaAsignada = null;
  }

  toggleFormularioCorreo(): void {
    this.mostrarFormularioCorreo = !this.mostrarFormularioCorreo;
    if (!this.mostrarFormularioCorreo) {
      this.panelCorreo = { correoCodigo: null };
    }
  }

  agregarCorreoAlFormulario(): void {
    const codigoRaw = this.panelCorreo.correoCodigo;
    if (codigoRaw === null || codigoRaw === undefined || codigoRaw === '') return;

    const correo = this.correosList.find(c => Number(c.codigo) === Number(codigoRaw));
    if (!correo) return;

    if (this.correosFormulario.some(c => Number(c.correoCodigo) === Number(codigoRaw))) {
      this.notificacionSnackbarService.warning('Duplicado', 'Ese correo ya esta en la lista');
      return;
    }

    const esNoAplica = this.esCorreoNoAplica(correo);

    if (!esNoAplica && !correo.recursoTipoId) {
      this.notificacionSnackbarService.error(
        'Error',
        `No se pudo determinar el tipo del correo ${correo.direccion}`
      );
      return;
    }

    // ─── NUEVO: bloquear conflictos con existentes ───
    const existentesNoAplica = this.correosExistentes.some(c => c.esNoAplica);
    const existentesNormales = this.correosExistentes.some(c => !c.esNoAplica);

    if (esNoAplica && existentesNormales) {
      this.notificacionSnackbarService.warning(
        'Conflicto',
        'El empleado ya tiene correos asignados. No puede agregar "NO APLICA".'
      );
      return;
    }

    if (!esNoAplica && existentesNoAplica) {
      this.notificacionSnackbarService.warning(
        'Conflicto',
        'El empleado ya tiene "NO APLICA" como correo. No puede agregar correos normales.'
      );
      return;
    }

    this.correosFormulario.push({
      correoCodigo: correo.codigo,
      direccion: correo.direccion || correo.nombre || 'NO APLICA',
      configurado: esNoAplica,
      esNoAplica,
      recursoTipoId: correo.recursoTipoId
    });

    // ─── FILTRO SOLO SOBRE LOS NUEVOS (existentes siempre se conservan) ───
    if (esNoAplica) {
      this.correosFormulario = this.correosFormulario.filter(
        c => c.esNoAplica || this.esCorreoExistente(c)
      );
    } else {
      this.correosFormulario = this.correosFormulario.filter(
        c => !c.esNoAplica || this.esCorreoExistente(c)
      );
    }

    if (this.correosFormulario.length > 0 && this.correosFormulario.every(c => !!c.configurado)) {
      this.errorCorreos = false;
    }

    this.panelCorreo = { correoCodigo: null };
    this.mostrarFormularioCorreo = false;
  }


  eliminarCorreoDelFormulario(index: number): void {
    const item = this.correosFormulario[index];
    if (!item) return;

    if (this.esCorreoExistente(item)) {
      this.notificacionSnackbarService.warning(
        'Correo ya asignado',
        'Este correo ya esta en recurso_asignado y no se puede quitar aqui'
      );
      return;
    }

    this.correosFormulario.splice(index, 1);
  }

  esCorreoExistente(item: any): boolean {
    if (!item) return false;
    return this.correosExistentes.some(
      e => Number(e.correoCodigo) === Number(item.correoCodigo)
    );
  }


  get correosDisponiblesParaSelect(): any[] {
    const yaSeleccionados = this.correosFormulario.map(c => Number(c.correoCodigo));

    const hayExistentesNoAplica = this.correosExistentes.some(c => c.esNoAplica);
    const hayExistentesNormales = this.correosExistentes.some(c => !c.esNoAplica);

    return this.correosList.filter(c => {
      if (yaSeleccionados.includes(Number(c.codigo))) return false;

      const esNoAplica = this.esCorreoNoAplica(c);

      // En yaAsignada: excluir NO APLICA (siempre)
      if (this.yaAsignada && esNoAplica) return false;

      // Si ya hay NO APLICA existente → no mostrar normales
      if (hayExistentesNoAplica && !esNoAplica) return false;

      // Si ya hay normales existentes → no mostrar NO APLICA
      if (hayExistentesNormales && esNoAplica) return false;

      return true;
    });
  }

  get textoCorreoTarjeta(): string {
    if (this.correosFormulario.length > 0) {
      return `${this.correosFormulario.length} ${this.correosFormulario.length === 1 ? 'correo' : 'correos'}`;
    }
    return 'Correo';
  }

  get tieneCorreoSeleccionado(): boolean {
    return this.correosFormulario.length > 0
      && this.correosFormulario.every(c => !!c.configurado);
  }



  // ==================== FILTROS Y SELECCION ====================

  filtrarEmpleados(): void {
    const termino = this.busquedaEmpleado.toLowerCase();
    this.empleadosFiltrados = this.empleados.filter(emp =>
      emp.nombre.toLowerCase().includes(termino) ||
      emp.apellido.toLowerCase().includes(termino) ||
      emp.cedula.includes(termino)
    );
  }


  seleccionarEmpleado(empleado: EmpleadoLlamarDatos): void {
    this.errorCorreos = false;
    this.errorSoftwareObligatorio = false;
    this.empleadoSeleccionado = empleado;
    this.busquedaEmpleado = '';
    this.empleadosFiltrados = [];
    this.pasoActual = 2;

    // Revisar recurso_asignado: si ya tiene correo, mostrarlo; si no, permitir seleccionar
    this.cargarCorreoDelEmpleado(empleado.cedula);
  }


  limpiarSeleccion(): void {
    this.empleadoSeleccionado = null;
  }


  limpiarSeleccionTotal(): void {
    this.empleadoSeleccionado = null;
    this.busquedaEmpleado = '';
    // Restaurar la lista completa de empleados
    this.empleadosFiltrados = [...this.empleados];
    this.observaciones = '';
    this.fechaAsignacion = new Date().toISOString().split('T')[0];
    this.fechaDevolucion = '';
    this.detalleDevolucion = '';
    this.mostrarDevolucion = false;
    this.esReasignacion = false;
    this.errorFechaDevolucion = false;
    this.numeroTelefonico = '';
    this.lineaSeleccionada = null;
    this.numeroLineaCodigo = null
    this.entregadoConCargador = false;
    this.entregadoConForro = false;
    this.entregadoConVidrioTemplado = false;
    this.softwareTipo2Seleccionados = [];
    this.correosFormulario = [];
    this.correosExistentes = [];
    this.correosList = [];
    this.panelActivo = false;
    this.panelTipo = '';
    this.errorNumeroTelefonico = false;
    this.errorAccesorios = false;
    this.errorCorreos = false;
    this.errorSoftwareObligatorio = false;
    this.panelCorreo = { correoCodigo: null };
    this.modoEditarCorreoYaAsignada = false;
    this.correosSnapshotYaAsignada = null;
    this.numeroTelefonoNoAplica = false;
    this.numeroTelefonico = '';
    this.lineaSeleccionada = null;
    this.numeroLineaCodigo = null;
    this.pasoActual = 1;
  }


  tieneSeleccion(): boolean {
    return this.empleadoSeleccionado !== null;
  }

  puedeAsignar(): boolean {
    const correosValidos =
      this.noAplicaSeleccionado ||
      (this.correosFormulario.length > 0 &&
        this.correosFormulario.every(c => !!c.configurado));

    const telefonoValido =
      this.numeroTelefonoNoAplica ||
      (!!this.numeroLineaCodigo && !!this.numeroTelefonico);

    return this.empleadoSeleccionado !== null
      && !!this.fechaAsignacion
      && telefonoValido
      && this.entregadoConCargador
      && correosValidos;
  }


  // ==================== VALIDACION DE FECHAS ====================


  isFechaDevolucionValida(): boolean {
    if (!this.fechaDevolucion) return false;

    // Obtener la fecha de asignacion (puede venir de dispositivo.fechaAsignacion o de la variable)
    const fechaAsignacionStr = this.yaAsignada
      ? this.dispositivo.fechaAsignacion
      : this.fechaAsignacion;

    if (!fechaAsignacionStr) return true; // Si no hay fecha de asignacion, no validar

    const fechaAsignacion = new Date(fechaAsignacionStr);
    const fechaDevolucion = new Date(this.fechaDevolucion);

    // Resetear horas para comparar solo fechas
    fechaAsignacion.setHours(0, 0, 0, 0);
    fechaDevolucion.setHours(0, 0, 0, 0);

    return fechaDevolucion >= fechaAsignacion;
  }

  validarFechaDevolucion(): void {
    if (this.fechaDevolucion && !this.isFechaDevolucionValida()) {
      this.errorFechaDevolucion = true;
    } else {
      this.errorFechaDevolucion = false;
    }
  }


  // ==================== ACCIONES PRINCIPALES ====================

  cerrar(): void {
    this.dialogRef.close({ success: false });
  }


  asignar(): void {
    // Validar que haya un empleado seleccionado
    if (!this.empleadoSeleccionado) {
      this.notificacionSnackbarService.warning('Empleado requerido', 'Seleccione un empleado');
      return;
    }

    // Validar que el empleado tenga cedula
    if (!this.empleadoSeleccionado.cedula || this.empleadoSeleccionado.cedula.trim() === '') {
      this.notificacionSnackbarService.error('Error', 'El empleado seleccionado no tiene cedula valida');
      return;
    }

    // Validar que el empleado tenga area
    if (!this.empleadoSeleccionado.area?.codigo) {
      this.notificacionSnackbarService.error('Error', 'El empleado seleccionado no tiene un area asignada');
      return;
    }

    // Validar fecha de asignacion
    if (!this.fechaAsignacion) {
      this.notificacionSnackbarService.warning('Fecha requerida', 'Seleccione una fecha de asignacion');
      return;
    }

    const telefonoValido =
      this.numeroTelefonoNoAplica ||
      (!!this.numeroLineaCodigo && !!this.numeroTelefonico);

    if (!telefonoValido) {
      this.notificacionSnackbarService.warning(
        'Numero requerido',
        'Debe seleccionar un numero telefonico'
      );
      return;
    }


    // Cargador obligatorio (al menos 1 accesorio entregado)
    if (!this.entregadoConCargador) {
      this.notificacionSnackbarService.warning(
        'Cargador requerido',
        'Debe entregar al menos el cargador'
      );
      return;
    }

    const tipoDesc = (this.dispositivo?.tipo?.descripcion ?? '').toUpperCase();
    const estadoEquipo = this.dispositivo?.estado || 'SIN ESTADO';


    let observacionesFormateadas = '';
    if (this.observaciones && this.observaciones.trim() !== '') {
      observacionesFormateadas = `ASIGNACION: ${this.observaciones}`;
    } else {
      observacionesFormateadas = `ASIGNACION: SE CONFIGURA Y ASIGNA ${tipoDesc} - ${estadoEquipo}`;
    }

    // Correo corporativo: solo se envia si el empleado NO tenia uno ya asignado
    const correosConBackup: any[] = [];
    if (!this.noAplicaSeleccionado) {
      for (const c of this.correosFormulario) {
        // ─── NUEVO: saltar si es "NO APLICA" ───
        if (this.esCorreoNoAplica(c)) continue;

        const yaExiste = this.correosExistentes.some(
          e => Number(e.correoCodigo) === Number(c.correoCodigo)
        );
        if (!yaExiste && c.configurado) {
          correosConBackup.push({
            correoCodigo: Number(c.correoCodigo),
            backupData: null,
            configuradoMovil: true,
            configuradoEquipo: false
          });
        }
      }
    }


    const softwares: any[] = this.softwareTipo2Seleccionados
      .filter(sw => sw?.codigo != null)
      .map(sw => ({
        softwareCodigo: Number(sw.codigo),
        politicaCodigo: 0
      }));


    const lineasConBackup: any[] = [];
    if (!this.numeroTelefonoNoAplica && this.numeroLineaCodigo) {
      lineasConBackup.push({
        lineaTelefonicaCodigo: Number(this.numeroLineaCodigo),
        backupData: null,
        configuradoMovil: true,
        configuradoEquipo: false
      });
    }

    const asignacionData = {
      empleadoCedula: this.empleadoSeleccionado.cedula,
      areaCodigo: this.empleadoSeleccionado.area.codigo,
      catalogoCodigo: 2,
      tipoCodigo: this.dispositivo.tipo?.codigo,
      serialActivo: this.dispositivo.serial,
      fechaAsignacion: this.fechaAsignacion,
      observaciones: observacionesFormateadas,
      softwares: softwares,
      correosConBackup: correosConBackup,
      lineasConBackup: lineasConBackup,
      configuradoMovil: true,

      detalleMovil: {
        numeroTelefonico: this.numeroTelefonoNoAplica ? 'NO APLICA' : (this.numeroTelefonico || null),
        lineaTelefonicaCodigo: this.numeroTelefonoNoAplica ? null : this.numeroLineaCodigo,
        entregadoConCargador: this.entregadoConCargador,
        entregadoConForro: this.entregadoConForro,
        entregadoConVidrioTemplado: this.entregadoConVidrioTemplado,
        configuradoMovil: true
      }
    };


    this.dialogRef.close({ success: true, data: asignacionData });
  }


  activarDevolucion(): void {
    this.cancelarCambiosSoftware();
    this.modoEdicionDetalle = false;
    this.mostrarDevolucion = true;
    this.esReasignacion = false;
    this.fechaDevolucion = new Date().toISOString().split('T')[0];
    this.detalleDevolucion = '';
    this.paso = 1;
  }


  // Confirmar y ejecutar la devolucion
  confirmarDevolver(): void {
    // Validar fecha
    if (!this.fechaDevolucion) {
      this.notificacionSnackbarService.warning('Fecha requerida', 'Seleccione una fecha de devolucion');
      return;
    }

    if (!this.isFechaDevolucionValida()) {
      this.notificacionSnackbarService.warning('Fecha invalida', 'La fecha de devolucion no puede ser anterior a la fecha de asignacion');
      return;
    }

    if (!this.dispositivo.asignacionId) {
      this.notificacionSnackbarService.error('Error', 'No se encontro el ID de la asignacion');
      return;
    }

    const observacionesCompletas = this.detalleDevolucion?.trim()
      ? `DEVOLUCION: ${this.detalleDevolucion}`
      : 'DEVOLUCION: SE DEVUELVE EQUIPO EN OPTIMAS CONDICIONES';

    const data = {
      observaciones: observacionesCompletas,
      fechaDevolucion: this.fechaDevolucion
    };

    this.registrarAsignacionesService.devolver(this.dispositivo.asignacionId, data).subscribe({
      next: () => {
        // SOLO CERRAR EL MODAL, no ir a asignacion
        this.dialogRef.close({ success: true, devuelta: true });
      },
      error: (err) => {
        console.error('Error al devolver:', err);
        this.notificacionSnackbarService.error('Error', err.error?.error || 'Error al devolver');
      }
    });
  }



  // Metodo para devolver (reiniciar seleccion)
  devolver(): void {
    this.empleadoSeleccionado = null;
    this.busquedaEmpleado = '';
    this.empleadosFiltrados = this.empleados;
    this.fechaDevolucion = '';
  }


  // Activar modo reasignacion (para Reasignar)
  activarReasignacion(): void {
    this.cancelarCambiosSoftware();
    this.modoEdicionDetalle = false;
    this.mostrarDevolucion = true;
    this.esReasignacion = true;
    this.fechaDevolucion = new Date().toISOString().split('T')[0];
    this.detalleDevolucion = '';
    this.paso = 1;
  }



  confirmarReasignar(): void {
    // Validar fecha
    if (!this.fechaDevolucion) {
      this.notificacionSnackbarService.warning('Fecha requerida', 'Seleccione una fecha de devolucion');
      return;
    }

    if (!this.isFechaDevolucionValida()) {
      this.notificacionSnackbarService.warning('Fecha invalida', 'La fecha de devolucion no puede ser anterior a la fecha de asignacion');
      return;
    }

    if (!this.dispositivo.asignacionId) {
      this.notificacionSnackbarService.error('Error', 'No se encontro el ID de la asignacion');
      return;
    }

    const observacionesCompletas = this.detalleDevolucion?.trim()
      ? `DEVOLUCION: ${this.detalleDevolucion}`
      : 'DEVOLUCION: SE DEVUELVE EQUIPO EN OPTIMAS CONDICIONES';

    const data = {
      observaciones: observacionesCompletas,
      fechaDevolucion: this.fechaDevolucion
    };

    this.registrarAsignacionesService.devolver(this.dispositivo.asignacionId, data).subscribe({
      next: () => {
        this.notificacionSnackbarService.success('Exito', 'Devolucion registrada');
        // Preparar para nueva asignacion
        this.prepararReasignacion();
      },
      error: (err) => {
        console.error('Error al devolver:', err);
        this.notificacionSnackbarService.error('Error', err.error?.error || 'Error al devolver');
      }
    });
  }


  // Metodo para preparar la reasignacion (nueva asignacion)
  private prepararReasignacion(): void {
    // Cambiar estado para mostrar formulario de nueva asignacion
    this.yaAsignada = false;
    this.mostrarDevolucion = false;

    // Limpiar selecciones previas
    this.empleadoSeleccionado = null;

    // Resetear fechas y observaciones para nueva asignacion
    this.fechaAsignacion = new Date().toISOString().split('T')[0];
    this.fechaDevolucion = '';
    this.observaciones = '';
    this.detalleDevolucion = '';

    this.numeroTelefonico = '';
    this.lineaSeleccionada = null;
    this.numeroLineaCodigo = null;
    this.entregadoConCargador = false;
    this.entregadoConForro = false;
    this.entregadoConVidrioTemplado = false;
    this.softwareTipo2Seleccionados = [];
    this.correosFormulario = [];
    this.correosExistentes = [];
    this.correosList = [];
    this.panelActivo = false;
    this.panelTipo = '';
    this.errorNumeroTelefonico = false;
    this.errorAccesorios = false;
    this.errorCorreos = false;
    this.errorSoftwareObligatorio = false;
    this.panelCorreo = { correoCodigo: null };
    this.modoEditarCorreoYaAsignada = false;
    this.correosSnapshotYaAsignada = null;
    this.numeroTelefonoNoAplica = false;
    this.numeroTelefonico = '';
    this.lineaSeleccionada = null;
    this.numeroLineaCodigo = null;


    // Resetear busquedas - IMPORTANTE: restaurar lista completa
    this.busquedaEmpleado = '';
    this.empleadosFiltrados = [...this.empleados];  // Restaurar lista completa

    this.notificacionSnackbarService.info('Reasignacion', 'Seleccione un nuevo empleado');


    this.pasoActual = 1;
    this.cargarLineasDisponibles();
  }



  // Metodo para reasignar (limpiar asignacion actual y mostrar formulario)
  reasignar(): void {
    // Activar el modo devolucion (igual que Devolver)
    this.mostrarDevolucion = true;
    // Establecer fecha actual por defecto
    this.fechaDevolucion = new Date().toISOString().split('T')[0];
    // Limpiar detalle de devolucion anterior
    this.detalleDevolucion = '';

    // Opcional: Mostrar mensaje
    this.notificacionSnackbarService.info('Reasignacion', 'Ingrese los detalles de devolucion para continuar');
  }



  // AUXILIARES

  // Metodo para obtener el titulo segun el estado
  getTitulo(): string {
    // Si no esta asignada
    if (!this.yaAsignada) {
      return 'Asignar Dispositivo';
    }

    // Si esta asignada y esta en modo devolucion
    if (this.mostrarDevolucion) {
      if (this.esReasignacion) {
        return 'Reasignacion de Dispositivo';
      }
      return 'Devolucion de Dispositivo';
    }

    // Si esta asignada y no en modo devolucion
    return 'Dispositivo Asignado';
  }


  siguientePaso(): void {
    if (this.pasoActual === 1 && !this.empleadoSeleccionado) {
      this.notificacionSnackbarService.warning('Empleado requerido', 'Seleccione un empleado');
      return;
    }

    if (this.pasoActual === 2) {
      this.errorNumeroTelefonico =
        !this.numeroTelefonoNoAplica && (!this.numeroLineaCodigo || !this.numeroTelefonico);
      this.errorAccesorios = !this.entregadoConCargador;

      if (this.errorNumeroTelefonico) {
        this.notificacionSnackbarService.warning(
          'Numero requerido',
          'Debe seleccionar un numero telefonico'
        );
        return;
      }
      if (this.errorAccesorios) {
        this.notificacionSnackbarService.warning(
          'Cargador requerido',
          'Debe marcar la entrega del cargador'
        );
        return;
      }
    }

    if (this.pasoActual === 3) {
      // ─── Validacion de correo: 1+ configurado O "NO APLICA" ───
      if (!this.noAplicaSeleccionado) {
        if (this.correosFormulario.length === 0) {
          this.errorCorreos = true;
          this.notificacionSnackbarService.warning(
            'Correo requerido',
            'Debe asignar al menos un correo o seleccionar "NO APLICA"'
          );
          return;
        }

        const noConfigurados = this.correosFormulario.filter(c => !c.configurado);
        if (noConfigurados.length > 0) {
          this.errorCorreos = true;
          this.notificacionSnackbarService.warning(
            'Correos pendientes',
            `Debe marcar como configurado: ${noConfigurados.map(c => c.direccion).join(', ')}`
          );
          return;
        }
      }
      this.errorCorreos = false;

      // ─── software obligatorio (WhatsApp) ───
      const obligatoriosNoSeleccionados = this.softwareObligatorios
        .filter(sw => !this.estaSeleccionadoTipo2(sw));

      if (obligatoriosNoSeleccionados.length > 0) {
        this.errorSoftwareObligatorio = true;
        this.notificacionSnackbarService.warning(
          'Aplicacion obligatoria',
          `Debe seleccionar: ${obligatoriosNoSeleccionados.map(s => s.nombre).join(', ')}`
        );
        return;
      }
      this.errorSoftwareObligatorio = false;
    }

    if (this.pasoActual < 4) {
      this.pasoActual++;
    }
  }

  anteriorPaso(): void {
    if (this.pasoActual > 1) {
      this.pasoActual--;

      // Si volvemos al Paso 1, limpiar seleccion y restaurar lista
      if (this.pasoActual === 1) {
        this.empleadoSeleccionado = null;
        this.busquedaEmpleado = '';
        this.empleadosFiltrados = [...this.empleados];
        this.errorNumeroTelefonico = false;
        this.errorAccesorios = false;
      }
    }
  }


  cambiarPaso(delta: number): void {
    if (this.modoEdicionDetalle) {
      this.cancelarEdicionDetalle();
    }

    this.cancelarCambiosSoftware();
    const nuevoPaso = this.paso + delta;
    if (nuevoPaso >= 1 && nuevoPaso <= this.totalPasos) {
      this.paso = nuevoPaso;
    }
  }

  cancelarDevolucion(): void {
    this.mostrarDevolucion = false;
    this.esReasignacion = false;
    this.fechaDevolucion = '';
    this.detalleDevolucion = '';
    this.errorFechaDevolucion = false;
    this.paso = 1;   // volver al primer paso
  }


  // MODAL ASIGNACION DE NUMERO


  abrirModalNumero(): void {

    // Si es NO APLICA (tablet u otro) → no abrir el modal
    if (this.numeroTelefonoNoAplica) {
      return;
    }

    this.mostrarModalNumero = true;
    this.busquedaNumeroModal = '';
    this.lineasFiltradasModal = [...this.lineasDisponibles];
    this.numeroSeleccionadoTemporal = this.numeroTelefonico || null;
    if (this.lineaSeleccionada) {
      this.numeroSeleccionadoTemporal = this.lineaSeleccionada.numero;
    }
  }

  cerrarModalNumero(): void {
    this.mostrarModalNumero = false;
    this.busquedaNumeroModal = '';
    this.numeroSeleccionadoTemporal = null;
  }

  filtrarNumerosModal(): void {
    const t = (this.busquedaNumeroModal || '').toLowerCase().trim();
    this.lineasFiltradasModal = t
      ? this.lineasDisponibles.filter(l =>
        (l.numero || '').toLowerCase().includes(t) ||
        (l.operador || '').toLowerCase().includes(t))
      : [...this.lineasDisponibles];
  }

  seleccionarNumeroTemporal(linea: LineaTelefonicaLlamarDatos): void {
    if (linea.ocupada) return;
    this.numeroSeleccionadoTemporal = linea.numero;
  }

  confirmarSeleccionNumero(): void {
    if (this.numeroSeleccionadoTemporal) {
      const linea = this.lineasDisponibles.find(
        l => l.numero === this.numeroSeleccionadoTemporal
      );
      if (linea && !linea.ocupada) {
        this.lineaSeleccionada = { ...linea, configuradoMovil: true };
        this.numeroTelefonico = linea.numero;
        this.numeroLineaCodigo = linea.codigo;
        this.numeroTelefonoNoAplica = false;
        this.errorNumeroTelefonico = false;
      }
    }
    this.cerrarModalNumero();
  }


  getNumeroSeleccionadoDisplay(): string {
    if (this.numeroTelefonoNoAplica) return 'NO APLICA';
    if (!this.lineaSeleccionada) return '';
    return `${this.lineaSeleccionada.numero} (${this.lineaSeleccionada.operador})`;
  }



  // ==================== APLICACIONES OBLIGATORIAS / OPCIONALES ====================

  private esWhatsappObligatorio(sw: any): boolean {
    return (sw?.nombre || '').toUpperCase().includes('WHATSAPP');
  }

  get softwareObligatorios(): any[] {
    // Modo vista (ya asignada): solo lo que esta en dispositivosmoviles_software
    // Nueva asignacion: todo el catalogo para poder elegir
    const source = this.yaAsignada
      ? this.softwareTipo2Seleccionados
      : this.softwareTipo2List;
    return source.filter(sw => this.esWhatsappObligatorio(sw));
  }

  get softwareOpcionales(): any[] {
    const source = this.yaAsignada
      ? this.softwareTipo2Seleccionados
      : this.softwareTipo2List;
    return source.filter(sw => !this.esWhatsappObligatorio(sw));
  }

  toggleConfiguradoCorreo(item: any): void {
    // 1. Bloquear si no estamos en modo edicion
    if (this.yaAsignada && !this.modoEditarCorreoYaAsignada) return;

    // 2. NO APLICA no se togglea
    if (item.esNoAplica) return;

    // 3.  BLOQUEAR CORREOS EXISTENTES (los que ya estan asignados en BD)
    if (this.esCorreoExistente(item)) return;

    item.configurado = !item.configurado;

    if (this.correosFormulario.length > 0 && this.correosFormulario.every(c => !!c.configurado)) {
      this.errorCorreos = false;
    }
  }

  onToggleCargador(): void {
    if (this.entregadoConCargador) {
      this.errorAccesorios = false;
    }
  }


  get noAplicaSeleccionado(): boolean {
    return this.softwareTipo2Seleccionados.some(
      sw => (sw?.nombre || '').trim().toUpperCase().includes('NO APLICA')
    );
  }

  get correoSeleccionadoValido(): boolean {
    const codigo = this.panelCorreo?.correoCodigo;
    return codigo !== null && codigo !== undefined && codigo !== '';
  }
  private deseleccionarNoAplica(): void {
    const idx = this.softwareTipo2Seleccionados.findIndex(
      sw => (sw?.nombre || '').trim().toUpperCase().includes('NO APLICA')
    );
    if (idx !== -1) {
      this.softwareTipo2Seleccionados.splice(idx, 1);
    }
  }

  private esCorreoNoAplica(correo: any): boolean {
    if (!correo) return false;

    // 1) Flag directo (seteado al agregar en el formulario)
    if (correo.esNoAplica === true) return true;

    // 2) Deteccion por texto (por si viene de BD o recurso_asignado)
    const texto = `${correo?.direccion || ''} ${correo?.nombre || ''} ${correo?.descripcion || ''}`
      .toUpperCase()
      .trim();
    return texto.includes('NO APLICA') || texto.includes('NO_APLICA');
  }


  cargarDetalleAsignado(cedula: string): void {
    if (!cedula) return;

    this.registrarAsignacionesService.listarRecursosPorEmpleado(cedula).subscribe({
      next: (recursos) => {
        const lineaRecurso = (recursos || []).find(
          (r: any) =>
            (r.recursoNombre || '').toUpperCase() === 'LINEATELEFONICA' &&
            r.activo === true
        );

        if (lineaRecurso) {
          this.numeroTelefonoNoAplica = false;
          this.numeroLineaCodigo = Number(lineaRecurso.recursoCodigoAsignado) || null;
          const numeroDirecto = (lineaRecurso.descripcionRecurso || '')
            .split(' - ')[0]
            .trim();
          if (numeroDirecto) this.numeroTelefonico = numeroDirecto;
        } else {
          this.numeroLineaCodigo = null;
          // Si NO es celular → NO APLICA
          if (!this.esCelularOTelefono) {
            this.numeroTelefonoNoAplica = true;
            this.numeroTelefonico = 'NO APLICA';
          }
        }
      },
      error: (err) => {
        console.error('Error al cargar detalle asignado:', err);
      }
    });
  }

  // GUARDAR CONFIGURACION DE CORREO  - CHECKBOX

  async guardarPanelCorreo(): Promise<void> {
    // Si esta en yaAsignada pero NO en modo edicion → solo cerrar
    if (this.yaAsignada && !this.modoEditarCorreoYaAsignada) {
      this.cerrarPanel();
      return;
    }

    // ─── NUEVA VALIDACION: todos los correos deben estar configurados ───
    const pendientes = this.correosFormulario.filter(
      c => !c.configurado && !c.esNoAplica && !this.esCorreoExistente(c)
    );

    if (pendientes.length > 0) {
      this.errorCorreos = true;
      this.notificacionSnackbarService.warning(
        'Accion requerida',
        'Debe configurar el correo antes de continuar.'
      );
      return;
    }

    // ─── 1. Detectar cambios en existentes vs snapshot ───
    const existentesModificados = this.correosFormulario.filter(c => {
      if (!this.esCorreoExistente(c)) return false;
      if (!c.numeroRecurso) return false;
      const original = this.correosSnapshot[Number(c.numeroRecurso)];
      if (original === undefined) return false;
      return !!c.configurado !== !!original;
    });

    // ─── 2. Detectar nuevos correos (solo en yaAsignada edit mode) ───
    const nuevosCorreos = this.yaAsignada
      ? this.correosFormulario.filter(c =>
        !this.esCorreoExistente(c) && !this.esCorreoNoAplica(c)
      )
      : [];

    // ─── 3. Si no hay cambios → limpiar estado ───
    if (existentesModificados.length === 0 && nuevosCorreos.length === 0) {
      if (this.yaAsignada) {
        this.modoEditarCorreoYaAsignada = false;
        this.mostrarFormularioCorreo = false;
        this.panelCorreo = { correoCodigo: null };
        this.correosSnapshotYaAsignada = null;
        // NO SE LLAMA cargarCorreoDelEmpleado
      } else {
        this.cerrarPanel();
      }
      this.notificacionSnackbarService.success('Guardado', 'Correos guardados correctamente');
      return;
    }

    // ─── 4. Persistir ───
    try {
      // 4a. Actualizar configurado en existentes
      for (const item of existentesModificados) {
        await firstValueFrom(
          this.registrarAsignacionesService.actualizarConfiguradoRecurso(
            Number(item.numeroRecurso),
            { configuradoMovil: !!item.configurado }
          )
        );
        this.correosSnapshot[Number(item.numeroRecurso)] = !!item.configurado;
        const existenteRef = this.correosExistentes.find(
          e => Number(e.numeroRecurso) === Number(item.numeroRecurso)
        );
        if (existenteRef) existenteRef.configurado = !!item.configurado;
      }

      // 4b. Agregar nuevos correos (solo en yaAsignada edit mode)
      if (nuevosCorreos.length > 0) {
        const cedula = this.dispositivo.empleadoCedula || this.dispositivo.asignadoCedula;

        if (!cedula) {
          this.notificacionSnackbarService.error('Error', 'No se encontro la cedula del empleado');
          return;
        }

        for (const c of nuevosCorreos) {
          if (!c.recursoTipoId) {
            this.notificacionSnackbarService.error(
              'Error',
              `El correo ${c.direccion} no tiene tipo definido. No se puede asignar.`
            );
            return;
          }

          await firstValueFrom(
            this.registrarAsignacionesService.asignarCorreo(
              cedula,
              Number(c.correoCodigo),
              Number(c.recursoTipoId),
              !!c.configurado
            )
          );
        }
      }

      const totalCambios = existentesModificados.length + nuevosCorreos.length;
      this.notificacionSnackbarService.success(
        'Guardado',
        `${totalCambios} cambio(s) guardado(s)`
      );

      // 4c. Recargar correos si se agregaron nuevos
      if (nuevosCorreos.length > 0) {
        const cedula = this.dispositivo.empleadoCedula || this.dispositivo.asignadoCedula;
        this.cargarCorreoDelEmpleado(cedula);
      }

      // 4d. Limpiar estado
      if (this.yaAsignada) {
        this.modoEditarCorreoYaAsignada = false;
        this.mostrarFormularioCorreo = false;
        this.panelCorreo = { correoCodigo: null };
        this.correosSnapshotYaAsignada = null;
      } else {
        this.cerrarPanel();
      }

    } catch (err: any) {
      console.error('Error guardando correos:', err);
      this.notificacionSnackbarService.error(
        'Error',
        err?.error?.error || 'No se pudieron guardar los cambios'
      );
    }

  }

  get correosPendientesCount(): number {
    return this.correosFormulario.filter(
      c => !c.configurado && !c.esNoAplica && !this.esCorreoExistente(c)
    ).length;
  }

  get numeroTelefonicoDisplay(): string {
    if (this.numeroTelefonoNoAplica) return 'NO APLICA';

    if (this.numeroLineaCodigo !== null && this.numeroLineaCodigo !== undefined) {
      const linea = this.lineasDisponibles.find(
        l => Number(l.codigo) === Number(this.numeroLineaCodigo)
      );
      if (linea?.numero) {
        return linea.operador
          ? `${linea.numero} - (${linea.operador})`
          : linea.numero;
      }
    }
    return this.numeroTelefonico || 'SIN NUMERO';
  }


  private get esCelularOTelefono(): boolean {
    const desc = (this.dispositivo?.tipo?.descripcion || '').trim().toUpperCase();
    if (!desc) return false;
    return desc.includes('CELULAR') ||
      desc.includes('TELÉFONO') ||
      desc.includes('TELEFONO') ||
      desc.includes('SMARTPHONE') ||
      desc.includes('MÓVIL') ||
      desc.includes('MOVIL');
  }

  private aplicarNoAplicaTelefono(): void {
    this.numeroTelefonoNoAplica = true;
    this.numeroLineaCodigo = null;
    this.numeroTelefonico = 'NO APLICA';
    this.lineaSeleccionada = null;
  }

  // MODO EDITAR

  activarEdicionDetalle(): void {
    // Guardar estado actual para poder restaurarlo si cancela
    this.snapshotEdicionDetalle = {
      numeroLineaCodigo: this.numeroLineaCodigo,
      numeroTelefonico: this.numeroTelefonico,
      entregadoConCargador: this.entregadoConCargador,
      entregadoConForro: this.entregadoConForro,
      entregadoConVidrioTemplado: this.entregadoConVidrioTemplado
    };
    this.modoEdicionDetalle = true;
  }

  cancelarEdicionDetalle(): void {
    if (this.snapshotEdicionDetalle) {
      this.numeroLineaCodigo = this.snapshotEdicionDetalle.numeroLineaCodigo;
      this.numeroTelefonico = this.snapshotEdicionDetalle.numeroTelefonico;
      this.entregadoConCargador = this.snapshotEdicionDetalle.entregadoConCargador;
      this.entregadoConForro = this.snapshotEdicionDetalle.entregadoConForro;
      this.entregadoConVidrioTemplado = this.snapshotEdicionDetalle.entregadoConVidrioTemplado;
    }
    this.snapshotEdicionDetalle = null;
    this.modoEdicionDetalle = false;
  }

  guardarEdicionDetalle(): void {
    this.snapshotEdicionDetalle = null;
    this.modoEdicionDetalle = false;
    this.notificacionSnackbarService.success(
      'Guardado',
      'Detalle actualizado correctamente'
    );
  }

  toggleModoAgregarSoftwareMovil(): void {
    if (!this.modoAgregarSoftwareMovil) {
      this.snapshotSoftwareMovil = JSON.parse(JSON.stringify(this.softwareTipo2Seleccionados));
    }
    this.modoEliminarSoftwareMovil = false;
    this.modoAgregarSoftwareMovil = !this.modoAgregarSoftwareMovil;
  }

  toggleModoEliminarSoftwareMovil(): void {
    if (!this.modoEliminarSoftwareMovil) {
      this.snapshotSoftwareMovil = JSON.parse(JSON.stringify(this.softwareTipo2Seleccionados));
    }
    this.modoAgregarSoftwareMovil = false;
    this.modoEliminarSoftwareMovil = !this.modoEliminarSoftwareMovil;
  }

  /** Apps del catalogo que NO estan seleccionadas aun */
  get softwareDisponiblesParaAgregar(): any[] {
    const selectedCodes = this.softwareTipo2Seleccionados.map(s => Number(s.codigo));
    return this.softwareTipo2List.filter(sw =>
      !selectedCodes.includes(Number(sw.codigo))
    );
  }

  async agregarSoftwareMovil(sw: any): Promise<void> {
    if (!this.dispositivo.serial || !this.dispositivo.asignacionId) return;

    try {
      await firstValueFrom(
        this.registrarAsignacionesService.asignarSoftwareMovil(
          this.dispositivo.serial,
          Number(sw.codigo),
          Number(this.dispositivo.asignacionId)
        )
      );
      this.cargarSoftwareMovilAsignado(this.dispositivo.serial);
      this.notificacionSnackbarService.success('Exito', `${sw.nombre} agregado`);
    } catch (err: any) {
      this.notificacionSnackbarService.error(
        'Error', err.error?.error || 'No se pudo agregar'
      );
    }
  }

  async eliminarSoftwareMovil(sw: any): Promise<void> {
    if (!this.dispositivo.serial) return;

    try {
      await firstValueFrom(
        this.registrarAsignacionesService.desasignarSoftwareMovil(
          this.dispositivo.serial,
          Number(sw.codigo)
        )
      );
      this.cargarSoftwareMovilAsignado(this.dispositivo.serial);
      this.notificacionSnackbarService.success('Exito', `${sw.nombre} eliminado`);
    } catch (err: any) {
      this.notificacionSnackbarService.error(
        'Error', err.error?.error || 'No se pudo eliminar'
      );
    }
  }


  get softwareCatalogoMovil(): any[] {
    return this.softwareTipo2List.filter(sw => !this.esWhatsappObligatorio(sw));
  }

  toggleSoftwareMovil(sw: any): void {
    // WhatsApp siempre bloqueado
    if (this.esWhatsappObligatorio(sw)) {
      this.notificacionSnackbarService.warning(
        'Aplicacion obligatoria',
        'WhatsApp no se puede modificar'
      );
      return;
    }

    const idx = this.softwareTipo2Seleccionados.findIndex(
      s => Number(s.codigo) === Number(sw.codigo)
    );

    if (this.modoAgregarSoftwareMovil) {
      // Modo agregar: solo permite agregar (no desmarcar los ya agregados)
      if (idx !== -1) {
        this.notificacionSnackbarService.info(
          'Ya asignado',
          `"${sw.nombre}" ya esta marcado`
        );
        return;
      }
      this.softwareTipo2Seleccionados.push(sw);

    } else if (this.modoEliminarSoftwareMovil) {
      // Modo eliminar: toggle (quita si esta, restaura si no esta)
      if (idx !== -1) {
        this.softwareTipo2Seleccionados.splice(idx, 1);
      } else {
        // Restaurar desde snapshot
        const original = this.snapshotSoftwareMovil.find(
          s => Number(s.codigo) === Number(sw.codigo)
        );
        if (original) this.softwareTipo2Seleccionados.push(original);
      }
    }
  }

  async guardarCambiosSoftware(): Promise<void> {
    if (!this.dispositivo.serial || !this.dispositivo.asignacionId) return;

    const snapshotCodes = this.snapshotSoftwareMovil.map(s => Number(s.codigo));
    const actualCodes = this.softwareTipo2Seleccionados.map(s => Number(s.codigo));

    const agregados = this.softwareTipo2Seleccionados.filter(
      s => !snapshotCodes.includes(Number(s.codigo))
    );
    const eliminados = this.snapshotSoftwareMovil.filter(
      s => !actualCodes.includes(Number(s.codigo))
    );

    // Si no hay cambios → solo cerrar modo
    if (agregados.length === 0 && eliminados.length === 0) {
      this.modoAgregarSoftwareMovil = false;
      this.modoEliminarSoftwareMovil = false;
      this.snapshotSoftwareMovil = [];
      return;
    }

    try {
      // POST para los agregados
      for (const sw of agregados) {
        await firstValueFrom(
          this.registrarAsignacionesService.asignarSoftwareMovil(
            this.dispositivo.serial,
            Number(sw.codigo),
            Number(this.dispositivo.asignacionId)
          )
        );
      }

      // DELETE para los eliminados
      for (const sw of eliminados) {
        await firstValueFrom(
          this.registrarAsignacionesService.desasignarSoftwareMovil(
            this.dispositivo.serial,
            Number(sw.codigo)
          )
        );
      }

      this.notificacionSnackbarService.success(
        'Guardado',
        `${agregados.length + eliminados.length} cambio(s) guardado(s)`
      );

      // Limpiar estado
      this.snapshotSoftwareMovil = [];
      this.modoAgregarSoftwareMovil = false;
      this.modoEliminarSoftwareMovil = false;

      // Recargar desde BD
      this.cargarSoftwareMovilAsignado(this.dispositivo.serial);

    } catch (err: any) {
      console.error('Error guardando software:', err);
      this.notificacionSnackbarService.error(
        'Error',
        err.error?.error || 'No se pudieron guardar los cambios'
      );
    }
  }

  get softwareOpcionalesEnModoEliminar(): any[] {
    return this.snapshotSoftwareMovil.filter(sw => !this.esWhatsappObligatorio(sw));
  }

  cancelarCambiosSoftware(): void {
    // Solo actuar si realmente hay una edicion activa
    if (!this.modoAgregarSoftwareMovil && !this.modoEliminarSoftwareMovil) {
      return;
    }

    // Restaurar el estado previo a la edicion
    this.softwareTipo2Seleccionados = JSON.parse(JSON.stringify(this.snapshotSoftwareMovil));
    this.snapshotSoftwareMovil = [];
    this.modoAgregarSoftwareMovil = false;
    this.modoEliminarSoftwareMovil = false;

    this.notificacionSnackbarService.info('Cancelado', 'Cambios descartados');
  }


  abrirModalEliminarSoftware(sw: any): void {
    this.softwareAEliminar = sw;
    this.mostrarModalEliminarSoftware = true;
  }

  cancelarEliminacionSoftware(): void {
    this.softwareAEliminar = null;
    this.mostrarModalEliminarSoftware = false;
  }

  confirmarEliminacionSoftware(): void {
    if (!this.softwareAEliminar) return;

    const idx = this.softwareTipo2Seleccionados.findIndex(
      s => Number(s.codigo) === Number(this.softwareAEliminar.codigo)
    );

    if (idx !== -1) {
      this.softwareTipo2Seleccionados.splice(idx, 1);
    }

    this.softwareAEliminar = null;
    this.mostrarModalEliminarSoftware = false;
  }


  activarEdicionCorreoYaAsignada(): void {
    this.modoEditarCorreoYaAsignada = true;
    this.mostrarFormularioCorreo = true;

    // Snapshot para poder cancelar
    this.correosSnapshotYaAsignada = JSON.parse(JSON.stringify(this.correosFormulario));

    // Asegurar que la lista de correos disponibles este cargada
    if (this.correosList.length === 0) {
      this.consultarCorreoService.listarDisponibles().subscribe({
        next: (data) => {
          this.correosList = (data || []).map((c: any) => ({
            ...c,
            codigo: Number(c.codigo),
            recursoTipoId: c.recursoTipo?.codigo
              ? Number(c.recursoTipo.codigo)
              : (c.recursoTipoCodigo ? Number(c.recursoTipoCodigo) : null)
          }));
        },
        error: (err) => {
          console.error('Error al cargar correos disponibles:', err);
          this.correosList = [];
        }
      });
    }
  }


  cancelarEdicionCorreoYaAsignada(): void {
    if (this.correosSnapshotYaAsignada) {
      this.correosFormulario = JSON.parse(JSON.stringify(this.correosSnapshotYaAsignada));
    }
    this.modoEditarCorreoYaAsignada = false;
    this.mostrarFormularioCorreo = false;
    this.panelCorreo = { correoCodigo: null };
    this.correosSnapshotYaAsignada = null;
  }
}

