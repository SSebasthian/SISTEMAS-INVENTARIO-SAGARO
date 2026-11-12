import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { catchError, forkJoin, of } from 'rxjs';
import { ConsultarSoftwareService } from '../../../arquitectura/servicio/consulta/ConsultarSoftware.service';
import { ConsultarBackupInformacionService } from '../../../arquitectura/servicio/consulta/ConsultarBackupInformacion.service';
import { RegistroBackupInformacionService } from '../../../arquitectura/servicio/registro/RegistroBackupInformacion.service';
import { NotificacionSnackbarService } from '../../../arquitectura/servicio/notificacion/notificacion-snackbar.service';
import { PermisoModuloService } from '../../../arquitectura/servicio/autenticacion/permiso-modulo.service';
import { BackupRegistro } from '../../../arquitectura/interface/Registro/BackupRegistro.interface';


@Component({
  selector: 'app-opc-backup',
  imports: [CommonModule, FormsModule, MatIconModule, MatFormFieldModule, MatInputModule],
  templateUrl: './opc-backup.component.html',
  styleUrl: './opc-backup.component.css'
})
export class OpcBackupComponent implements OnInit {


  // ========== TIPO ==========
  tipoSeleccionado: 'EQUIPO' | 'CORREO' = 'EQUIPO';

  // ========== MODELO ==========
  backup: BackupRegistro = this.nuevoBackup();

  // ========== LISTAS ==========
  programasBackup: any[] = [];
  backupsRegistrados: any[] = [];
  backupsFiltrados: any[] = [];

  // ========== FILTROS ==========
  filtroPrograma: number | null = null;
  busquedaNombre: string = '';

  // ========== ESTADO ==========
  modoEdicion: boolean = false;
  codigoOriginal: number | null = null;
  intentadoGuardar: boolean = false;
  enviando: boolean = false;
  cargando: boolean = false;

  // ========== MODOS ==========
  modoUbicacion: 'normales' | 'excluidas' = 'normales';
  mostrarFormulario: boolean = true;

  // ========== MODAL ELIMINAR / INACTIVAR ==========
  mostrarModalDesactivar: boolean = false;
  backupADesactivar: any = null;


  // ========== MODAL BUSCAR BACKUP para EDITAR ==========
  mostrarModalBuscarBackup: boolean = false;
  busquedaBackupModal: string = '';
  resultadosBusquedaModal: any[] = [];
  buscandoModal: boolean = false;



  constructor(
    private consultarSoftwareService: ConsultarSoftwareService,
    private consultarBackupInformacionService: ConsultarBackupInformacionService,
    private registroBackupInformacionService: RegistroBackupInformacionService,
    private notificacionSnackbarService: NotificacionSnackbarService,
    private permisoModuloService: PermisoModuloService
  ) { }



  // ========== PERMISOS ==========
  get puedeRegistrar(): boolean {
    return this.permisoModuloService.puede('GESTION', 'REGISTRAR');
  }

  get puedeEditar(): boolean {
    return this.permisoModuloService.puede('GESTION', 'EDITAR');
  }

  ngOnInit(): void {
    this.cargarProgramasBackup();
  }

  // ========== CARGA DE DATOS ==========
  private backupsTodos: any[] = [];

  cargarProgramasBackup(): void {
    this.consultarSoftwareService.listarPorTipo(2).subscribe({
      next: (data) => {
        this.programasBackup = data.filter((p) => p.codigo !== 0);
        this.cargarTodosLosBackups();
      },
      error: (err) => {
        console.error('Error al cargar programas de backup', err);
        this.notificacionSnackbarService.error('Error', 'No se pudieron cargar los programas de backup');
      },
    });
  }

  cargarTodosLosBackups(): void {
    if (this.programasBackup.length === 0) {
      this.backupsRegistrados = [];
      this.backupsTodos = [];
      return;
    }

    this.cargando = true;

    const peticiones: any[] = [];
    const solicitudes: { prog: any; tipo: 'EQUIPO' | 'CORREO' }[] = [];

    this.programasBackup.forEach((prog) => {
      peticiones.push(
        this.consultarBackupInformacionService
          .listarPorSoftwareYTipo(prog.codigo, 'EQUIPO')
          .pipe(catchError(() => of([])))
      );
      solicitudes.push({ prog, tipo: 'EQUIPO' });

      peticiones.push(
        this.consultarBackupInformacionService
          .listarPorSoftwareYTipo(prog.codigo, 'CORREO')
          .pipe(catchError(() => of([])))
      );
      solicitudes.push({ prog, tipo: 'CORREO' });
    });

    forkJoin(peticiones).subscribe({
      next: (resultados) => {
        const todos: any[] = [];

        resultados.forEach((lista, i) => {
          const { prog } = solicitudes[i];
          (lista as any[]).forEach((b) => {
            todos.push({
              ...b,
              // aqui ya sabemos el nombre real, sin adivinar por codigo
              programa: prog.nombre || 'Sin programa',
              // normalizamos el codigo del software para que editar() siga funcionando
              software: {
                ...(b.software || {}),
                codigo: Number(b.software?.codigo ?? prog.codigo),
              },
            });
          });
        });

        this.backupsTodos = todos;

        this.backupsRegistrados = todos.filter(
          (b) => b.tipo === this.tipoSeleccionado
        );

        this.aplicarFiltros();
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al cargar backups', err);
        this.backupsRegistrados = [];
        this.backupsTodos = [];
        this.cargando = false;
      },
    });
  }

  getProgramaPorCodigo(codigo: number): any {
    return this.programasBackup.find((p) => p.codigo === codigo) || null;
  }

  // ========== FILTROS ==========
  aplicarFiltros(): void {
    let lista = [...this.backupsRegistrados];

    if (this.filtroPrograma !== null && this.filtroPrograma !== undefined) {
      lista = lista.filter(
        (b) => Number(b.software?.codigo) === Number(this.filtroPrograma)
      );
    }

    const termino = (this.busquedaNombre || '').toLowerCase().trim();
    if (termino) {
      lista = lista.filter((b) =>
        (b.nombre || '').toLowerCase().includes(termino)
      );
    }

    this.backupsFiltrados = lista;
  }

  // ========== TIPO ==========
  cambiarTipo(tipo: 'EQUIPO' | 'CORREO'): void {
    if (this.tipoSeleccionado === tipo) return;
    if (this.modoEdicion && !confirm('¿Descartar los cambios en edicion?')) return;

    this.tipoSeleccionado = tipo;
    this.limpiarFormulario();
    this.backupsRegistrados = [];
    this.backupsFiltrados = [];
    this.cargarTodosLosBackups();
  }

  // ========== REGISTRAR / ACTUALIZAR ==========
  registrar(): void {
    if (!this.puedeRegistrar) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes registrar backups');
      return;
    }
    if (this.enviando) return;

    this.intentadoGuardar = true;

    if (!this.esFormularioValido()) {
      this.notificacionSnackbarService.warning('Campos incompletos', 'Complete todos los campos obligatorios');
      return;
    }

    if (!this.validarLongitudUbicaciones()) {
      this.enviando = false;
      return;
    }

    this.enviando = true;
    const payload = this.construirPayload();

    this.registroBackupInformacionService.guardar(payload).subscribe({
      next: (respuesta) => {
        this.notificacionSnackbarService.success(
          'Backup registrado',
          `"${this.backup.nombre}" creado correctamente`
        );
        this.intentadoGuardar = false;
        this.enviando = false;
        this.limpiarFormulario();
        this.cargarTodosLosBackups();
      },
      error: (err) => {
        console.error('Error al registrar backup', err);
        const mensaje = err.error?.error || err.message || 'Error desconocido';
        this.notificacionSnackbarService.error('Error al registrar', mensaje);
        this.enviando = false;
      },
    });
  }

  actualizar(): void {
    if (!this.puedeEditar) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes editar backups');
      return;
    }
    if (this.enviando) return;
    if (!this.codigoOriginal) {
      this.notificacionSnackbarService.error('Error', 'No hay backup en edicion');
      return;
    }

    this.intentadoGuardar = true;

    if (!this.esFormularioValido()) {
      this.notificacionSnackbarService.warning('Campos incompletos', 'Complete todos los campos obligatorios');
      return;
    }

    if (!this.validarLongitudUbicaciones()) {
      this.enviando = false;
      return;
    }

    this.enviando = true;
    const payload = this.construirPayload();

    this.registroBackupInformacionService
      .actualizar(this.codigoOriginal, payload)
      .subscribe({
        next: () => {
          this.notificacionSnackbarService.success(
            'Backup actualizado',
            `"${this.backup.nombre}" actualizado correctamente`
          );
          this.intentadoGuardar = false;
          this.enviando = false;
          this.limpiarFormulario();
          this.cargarTodosLosBackups();
        },
        error: (err) => {
          console.error('Error al actualizar backup', err);
          const mensaje = err.error?.error || err.message || 'Error desconocido';
          this.notificacionSnackbarService.error('Error al actualizar', mensaje);
          this.enviando = false;
        },
      });
  }


  // ========== EDICION ==========
  editar(item: any): void {
    if (!this.puedeEditar) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes editar backups');
      return;
    }

    this.modoEdicion = true;
    this.codigoOriginal = item.codigo;
    this.mostrarFormulario = true;

    this.backup = {
      codigo: item.codigo,
      nombre: item.nombre || '',
      frecuencia: item.frecuencia || '',
      dia: item.dia ?? null,
      hora: item.hora || null,
      ubicaciones: item.ubicacion
        ? item.ubicacion.split(';').filter((u: string) => u.trim() !== '')
        : [''],
      ubicacionesExcluidas: item.ubicacionExcluida
        ? item.ubicacionExcluida.split(';').filter((u: string) => u.trim() !== '')
        : [''],
      softwareCodigo: item.software?.codigo || null,
      tipo: this.tipoSeleccionado,
      activo: item.activo === true,
    };

    this.modoUbicacion = 'normales';
    this.notificacionSnackbarService.info('Edicion', `Editando "${item.nombre}"`);
  }

  cancelarEdicion(): void {
    this.limpiarFormulario();
    this.notificacionSnackbarService.info('Edicion cancelada', 'Los cambios fueron descartados');
  }

  limpiarFormulario(): void {
    this.backup = this.nuevoBackup();
    this.modoEdicion = false;
    this.codigoOriginal = null;
    this.intentadoGuardar = false;
    this.modoUbicacion = 'normales';
  }

  private nuevoBackup(): BackupRegistro {
    return {
      nombre: '',
      frecuencia: '',
      dia: null,
      hora: null,
      ubicaciones: [''],
      ubicacionesExcluidas: [''],
      softwareCodigo: null,
      tipo: this.tipoSeleccionado,
      activo: true,
    };
  }

  // ========== VALIDACION ==========
  private esFormularioValido(): boolean {
    if (!this.backup.softwareCodigo) return false;
    if (!this.backup.nombre?.trim()) return false;
    if (!this.backup.frecuencia) return false;
    if (!this.ubicacionValida) return false;

    if (this.backup.frecuencia !== 'DIARIO') {
      const dia = Number(this.backup.dia);
      if (!dia || dia < 1) return false;
      if (this.backup.frecuencia === 'SEMANAL' && dia > 7) return false;
      if (this.backup.frecuencia === 'MENSUAL' && dia > 30) return false;
    }
    return true;
  }

  get ubicacionValida(): boolean {
    return this.backup.ubicaciones.some((u) => u.trim() !== '');
  }

  // ========== PAYLOAD ==========
  private construirPayload(): any {
    return {
      nombre: this.backup.nombre.trim().toUpperCase(),
      frecuencia: this.backup.frecuencia,
      ubicacion: this.backup.ubicaciones.filter((u) => u.trim() !== '').join(';'),
      ubicacionExcluida: this.backup.ubicacionesExcluidas
        .filter((u) => u.trim() !== '')
        .join(';'),
      dia: this.backup.frecuencia === 'DIARIO' ? 0 : this.backup.dia || 0,
      hora: this.backup.hora || '00:00:00',
      software: { codigo: Number(this.backup.softwareCodigo) },
      activo: this.backup.activo,
      tipo: this.tipoSeleccionado,
    };
  }

  // ========== FRECUENCIA ==========
  onFrecuenciaChange(): void {
    if (this.backup.frecuencia === 'DIARIO') {
      this.backup.dia = null;
    }
  }

  get maxDia(): number {
    if (this.backup.frecuencia === 'SEMANAL') return 7;
    if (this.backup.frecuencia === 'MENSUAL') return 30;
    return 30;
  }

  // ========== UBICACIONES ==========
  cambiarModoUbicacion(modo: 'normales' | 'excluidas'): void {
    this.modoUbicacion = modo;
  }

  agregarUbicacion(): void {
    this.backup.ubicaciones.push('');
  }

  eliminarUbicacion(index: number): void {
    if (this.backup.ubicaciones.length > 1) {
      this.backup.ubicaciones.splice(index, 1);
    } else {
      this.notificacionSnackbarService.warning('Advertencia', 'Debe haber al menos una ubicacion');
    }
  }

  agregarUbicacionExcluida(): void {
    this.backup.ubicacionesExcluidas.push('');
  }

  eliminarUbicacionExcluida(index: number): void {
    if (this.backup.ubicacionesExcluidas.length > 1) {
      this.backup.ubicacionesExcluidas.splice(index, 1);
    } else {
      this.notificacionSnackbarService.warning('Advertencia', 'Debe haber al menos una ubicacion excluida');
    }
  }

  trackByIndex(index: number, item: any): number {
    return index;
  }

  // ========== ACTIVAR / DESACTIVAR ==========
  toggleActivo(item: any): void {
    if (!this.puedeEditar) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes modificar backups');
      return;
    }

    if (item.activo) {
      // Desactivar → confirmar
      this.backupADesactivar = item;
      this.mostrarModalDesactivar = true;
      return;
    }

    // Activar directamente
    this.cambiarEstadoBackup(item, true);
  }

  confirmarDesactivar(): void {
    if (!this.backupADesactivar) return;
    this.cambiarEstadoBackup(this.backupADesactivar, false);
  }

  cancelarDesactivar(): void {
    this.mostrarModalDesactivar = false;
    this.backupADesactivar = null;
  }

  private cambiarEstadoBackup(item: any, nuevoEstado: boolean): void {
    const payload = {
      nombre: item.nombre,
      frecuencia: item.frecuencia,
      ubicacion: item.ubicacion || '',
      ubicacionExcluida: item.ubicacionExcluida || '',
      dia: item.dia || 0,
      hora: item.hora || '00:00:00',
      software: { codigo: item.software?.codigo },
      activo: nuevoEstado,
      tipo: this.tipoSeleccionado,
    };

    this.registroBackupInformacionService
      .actualizar(item.codigo, payload)
      .subscribe({
        next: () => {
          this.notificacionSnackbarService.success(
            'Estado actualizado',
            `"${item.nombre}" ${nuevoEstado ? 'activado' : 'desactivado'}`
          );
          this.mostrarModalDesactivar = false;
          this.backupADesactivar = null;
          this.cargarTodosLosBackups();
        },
        error: (err) => {
          console.error('Error al cambiar estado', err);
          this.notificacionSnackbarService.error('Error', 'No se pudo cambiar el estado');
          this.mostrarModalDesactivar = false;
          this.backupADesactivar = null;
        },
      });
  }

  // ========== HELPERS DE UI ==========
  get badgesFrecuencia(): { [key: string]: string } {
    return {
      DIARIO: 'Diario',
      SEMANAL: 'Semanal',
      MENSUAL: 'Mensual',
    };
  }

  getUbicaciones(item: any): string[] {
    return item.ubicacion
      ? item.ubicacion.split(';').filter((u: string) => u.trim() !== '')
      : [];
  }

  getUbicacionesExcluidas(item: any): string[] {
    return item.ubicacionExcluida
      ? item.ubicacionExcluida.split(';').filter((u: string) => u.trim() !== '')
      : [];
  }


  onNombreBackupInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    // Elimina TODOS los espacios (incluye tabs) y convierte a mayúscula
    const valor = (input.value || '').replace(/\s+/g, '').toUpperCase();

    this.backup.nombre = valor;
    input.value = valor;
  }

  bloquearEspacios(event: KeyboardEvent): void {
    if (event.key === ' ' || event.code === 'Space') {
      event.preventDefault();
    }
  }



  // COINCIDENCIAS mostrar


  get coincidenciasNombre(): any[] {
    if (this.modoEdicion) return [];
    const texto = (this.backup.nombre || '').toLowerCase().trim();
    if (texto.length < 2) return [];

    return this.backupsTodos
      .filter(b => (b.nombre || '').toLowerCase().includes(texto))
      .slice(0, 5);
  }

  get nombreExisteExacto(): boolean {
    if (this.modoEdicion) return false;
    const texto = (this.backup.nombre || '').toLowerCase().trim();
    if (!texto) return false;
    return this.backupsTodos.some(
      b => (b.nombre || '').toLowerCase() === texto
    );
  }



  esCoincidenciaExactaNombre(item: any): boolean {
    if (!this.backup.nombre) return false;
    const texto = this.backup.nombre.toLowerCase().trim();
    return (item.nombre || '').toLowerCase() === texto;
  }




  // MODAL PARA EDITAR


  abrirModalBuscarBackup(): void {
    if (!this.puedeEditar) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes editar backups');
      return;
    }
    this.mostrarModalBuscarBackup = true;
    this.busquedaBackupModal = '';
    this.resultadosBusquedaModal = [];
  }

  cerrarModalBuscarBackup(): void {
    this.mostrarModalBuscarBackup = false;
    this.busquedaBackupModal = '';
    this.resultadosBusquedaModal = [];
  }

  buscarBackupsEnModal(): void {
    const texto = (this.busquedaBackupModal || '').toLowerCase().trim();
    if (texto.length < 2) {
      this.resultadosBusquedaModal = [];
      return;
    }

    //busca en TODOS los backups (EQUIPO + CORREO), no solo en los del tipo actual
    this.resultadosBusquedaModal = this.backupsTodos
      .filter(
        (b) =>
          (b.nombre || '').toLowerCase().includes(texto) ||
          (b.programa || '').toLowerCase().includes(texto) ||
          (b.frecuencia || '').toLowerCase().includes(texto) ||
          (b.tipo || '').toLowerCase().includes(texto)
      )
      .sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));
  }

  seleccionarBackupDelModal(item: any): void {
    if (!this.puedeEditar) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes editar backups');
      return;
    }
    this.editar(item);
    this.cerrarModalBuscarBackup();
  }


  // ERROR AL SUPERAR EL LIMITE DE CARACTERISTICAS DE WINDOWS

  private validarLongitudUbicaciones(): boolean {
    const ubicacion = this.backup.ubicaciones
      .filter((u) => u.trim() !== '')
      .join(';');

    const excluida = this.backup.ubicacionesExcluidas
      .filter((u) => u.trim() !== '')
      .join(';');

    // Validar ubicaciones normales
    if (ubicacion.length > 255) {
      this.notificacionSnackbarService.error(
        'Demasiadas ubicaciones',
        `La suma de rutas normales (${ubicacion.length} caracteres) excede el maximo permitido (255)`
      );
      return false;
    }

    // Validar ubicaciones excluidas
    if (excluida.length > 255) {
      this.notificacionSnackbarService.error(
        'Demasiadas ubicaciones excluidas',
        `La suma de rutas excluidas (${excluida.length} caracteres) excede el maximo permitido (255)`
      );
      return false;
    }

    return true;
  }
}
