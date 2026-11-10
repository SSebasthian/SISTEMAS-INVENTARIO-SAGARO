import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon'
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { FormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatDialogRef } from '@angular/material/dialog';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSelectModule } from '@angular/material/select';
import { PermisosPermisosService } from '../../../arquitectura/servicio/permisos/permisos-permisos.service';
import { PermisoModuloService } from '../../../arquitectura/servicio/autenticacion/permiso-modulo.service';
import { NotificacionSnackbarService } from '../../../arquitectura/servicio/notificacion/notificacion-snackbar.service';



@Component({
  selector: 'app-permisos-permisos',
  imports: [CommonModule, MatIconModule, MatIconModule, MatFormFieldModule, MatInputModule, MatSlideToggleModule, FormsModule, MatDialogModule, MatSelectModule, MatAutocompleteModule],
  templateUrl: './permisos-permisos.component.html',
  styleUrl: './permisos-permisos.component.css'
})
export class PermisosPermisosComponent implements OnInit {

  // ============================================
  // VARIABLES DE ESTADO DE LA VISTA
  // ============================================
  filtro: string = '';
  permisoSeleccionado: any = null;
  editando: boolean = false;
  modoCrearPermiso: boolean = false;
  verPermisosxRol: boolean = false;

  // ============================================
  // DATOS PRINCIPALES
  // ============================================
  permisos: any[] = [];
  rolesPorPermiso: any[] = [];

  // ============================================
  // DATOS PARA SELECTORES DE MÓDULOS Y ACCIONES
  // ============================================
  modulosDisponibles: string[] = [];
  accionesDisponibles: string[] = [];
  accionesDisponiblesEditar: string[] = [];

  // ============================================
  // VARIABLES AUXILIARES
  // ============================================
  moduloSeleccionado: string = '';
  accionSeleccionada: string = '';
  mensajeError: string = '';
  errorNuevaAccion: string = '';
  mostrarModal: boolean = false;
  permisoAInactivar: any = null;
  esActivacion: boolean = false;

  // ============================================
  // VARIABLES PARA AUTOCOMPLETADO
  // ============================================
  modulosFiltradosNuevos: string[] = [];
  accionesDisponiblesPorModulo: string[] = [];
  buscarModuloNuevoActivo: boolean = false;
  buscarAccionActivo: boolean = false;

  modulosFiltradosEditar: string[] = [];
  accionesFiltradasEditar: string[] = [];
  buscarModuloEditarActivo: boolean = false;
  buscarAccionEditarActivo: boolean = false;




  // ============================================
  // OBJETO PARA NUEVO PERMISO
  // ============================================
  nuevoPermiso: any = {
    modulo: '',
    accion: '',
    moduloNuevo: '',
    accionNueva: ''
  };


  // ============================================
  // CONSTRUCTOR
  // ============================================
  constructor(
    private dialog: MatDialogRef<PermisosPermisosComponent>,
    private permisosPermisosService: PermisosPermisosService,
    public permisoModuloService: PermisoModuloService,
    private notificacionSnackbarService: NotificacionSnackbarService
  ) { }


  // ============================================
  // INICIALIZACION DEL COMPONENTE
  // ============================================
  ngOnInit() {
    this.cargarListaPermisos();
    this.cargarModulos();
  }

  obtenerModuloActual(): string {
    if (this.nuevoPermiso.modulo === 'otro' && this.nuevoPermiso.moduloNuevo) {
      return this.limpiarTexto(this.nuevoPermiso.moduloNuevo);
    } else if (this.nuevoPermiso.modulo && this.nuevoPermiso.modulo !== 'otro') {
      return this.limpiarTexto(this.nuevoPermiso.modulo);
    }
    return '';
  }

  /** Verifica si la nueva accion ya existe con el modulo actual */
  verificarNuevaAccion() {
    const accionNueva = this.nuevoPermiso.accionNueva;

    if (!accionNueva || accionNueva.trim() === '') {
      this.errorNuevaAccion = '';
      return;
    }

    const moduloActual = this.obtenerModuloActual();

    if (!moduloActual) {
      this.errorNuevaAccion = 'Primero selecciona o crea un modulo';
      return;
    }

    const accionLimpia = this.limpiarTexto(accionNueva);
    const moduloLimpio = moduloActual;

    // Buscar si ya existe un permiso con este modulo + accion
    const existe = this.permisos.some(permiso =>
      permiso.modulo === moduloLimpio &&
      permiso.accion === accionLimpia
    );

    if (existe) {
      this.errorNuevaAccion = `❌ La accion "${accionLimpia}" ya existe para el modulo "${moduloLimpio}"`;
    } else {
      this.errorNuevaAccion = '';
    }
  }

  // ============================================
  // METODOS DE CARGA DE DATOS
  // ============================================



  /** Cargar la lista de permisos desde el backend */
  cargarListaPermisos() {
    this.permisosPermisosService.obtenerPermisos().subscribe({
      next: (data) => {
        // Ordenar los permisos por ID de menor a mayor
        this.permisos = data.sort((a, b) => a.id - b.id);
        console.log('Se Listan los Permisos:');
      },
      error: (err) => {
        this.notificacionSnackbarService.error('Error', 'No se pudieron cargar los permisos');
        console.error(err);
      }
    });
  }

  /** Carga los modulos unicos para los selectores */
  cargarModulos() {
    this.permisosPermisosService.obtenerModulos().subscribe({
      next: (data) => {
        this.modulosDisponibles = data;
      },
      error: (err) => {
        this.notificacionSnackbarService.error('Error', 'No se pudieron cargar los modulos');
        console.error(err);
      }
    });
  }



  // ============================================
  // METODOS PARA CREAR PERMISO
  // ============================================


  /** Abre el formulario para crear un nuevo permiso */
  crearPermisos() {
    this.modoCrearPermiso = true;
    this.editando = false;
    this.verPermisosxRol = false;
    this.mensajeError = '';

    this.nuevoPermiso = {
      modulo: '',
      accion: '',
      moduloNuevo: '',
      accionNueva: ''
    };
  }


  /** Verifica si el permiso existe antes de crearlo */
  verificarYCrearPermiso() {
    if (!this.nuevoPermiso.modulo || !this.nuevoPermiso.accion) {
      this.notificacionSnackbarService.error('Campos incompletos', 'Complete modulo y accion');
      return;
    }

    this.permisosPermisosService.verificarPermiso(this.nuevoPermiso.modulo, this.nuevoPermiso.accion).subscribe({
      next: (resp) => {
        if (resp.existe) {
          this.mensajeError = `El Permiso "${this.nuevoPermiso.modulo} - ${this.nuevoPermiso.accion}" Ya Existe`;
          this.notificacionSnackbarService.error('Permiso duplicado', this.mensajeError);
        } else {
          this.crearNuevoPermiso();
        }
      },
      error: (err) => console.error(err)
    });
  }


  /** Crea un nuevo permiso en el backend */
  crearNuevoPermiso() {

    // Verificar permiso para editar
    if (!this.permisoModuloService.puede('ADMIN', 'CREAR')) {
      this.notificacionSnackbarService.error('Sin permiso', 'No tienes permiso para crear permisos');
      return;
    }


    // Preparar los datos antes de enviar
    let moduloFinal = this.nuevoPermiso.modulo;
    let accionFinal = this.nuevoPermiso.accion;

    if (this.nuevoPermiso.modulo === 'otro' && this.nuevoPermiso.moduloNuevo) {
      moduloFinal = this.nuevoPermiso.moduloNuevo;
    }

    if (this.nuevoPermiso.accion === 'otro' && this.nuevoPermiso.accionNueva) {
      accionFinal = this.nuevoPermiso.accionNueva;
    }

    moduloFinal = this.limpiarTexto(moduloFinal);
    accionFinal = this.limpiarTexto(accionFinal);

    if (!moduloFinal || !accionFinal) {
      this.mensajeError = 'Modulo y accion no pueden estar vacios';
      return;
    }

    const permisoData = {
      modulo: moduloFinal,
      accion: accionFinal
    };

    this.permisosPermisosService.crearPermisoSiNoExiste(permisoData).subscribe({
      next: (resp) => {
        if (resp.creado) {
          this.modoCrearPermiso = false;
          this.nuevoPermiso = { modulo: '', accion: '', moduloNuevo: '', accionNueva: '' };
          this.cargarListaPermisos();
          this.cargarModulos();
          this.notificacionSnackbarService.success('Permiso creado', resp.mensaje || 'Creado correctamente');
        } else {
          this.notificacionSnackbarService.error('Error', resp.mensaje || 'No se pudo crear');
        }
      },
      error: (err) => {
        this.notificacionSnackbarService.error('Error del servidor', 'No se pudo crear el permiso');
        console.error(err);
      }
    });
  }





  // ============================================
  // METODOS PARA EDITAR PERMISO
  // ============================================

  /** Abre el formulario para editar un permiso existente */
  editarPermiso(permiso: any) {

    // Verificar permiso para editar
    if (!this.permisoModuloService.puede('ADMIN', 'EDITAR')) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes editar permisos');
      return;
    }

    this.permisoSeleccionado = {
      ...permiso,
      moduloOriginal: permiso.modulo,
      accionOriginal: permiso.accion,
      moduloNuevo: '',
      accionNueva: ''
    };
    this.editando = true;
    this.modoCrearPermiso = false;
    this.verPermisosxRol = false;
    this.mensajeError = '';


    // Cargar acciones disponibles para el modulo actual
    if (permiso.modulo) {
      this.permisosPermisosService.obtenerAccionesPorModulo(permiso.modulo).subscribe({
        next: (data) => {
          this.accionesDisponiblesEditar = data;
        },
        error: (err) => console.error(err)
      });
    }
  }



  /** Guarda los cambios del permiso editado */
  guardarPermiso() {
    let moduloFinal = this.permisoSeleccionado.modulo;
    let accionFinal = this.permisoSeleccionado.accion;

    // Si selecciono "otro" y escribio un nuevo modulo
    if (this.permisoSeleccionado.modulo === 'otro' && this.permisoSeleccionado.moduloNuevo) {
      moduloFinal = this.permisoSeleccionado.moduloNuevo;
    }

    // Si selecciono "otro" y escribio una nueva accion
    if (this.permisoSeleccionado.accion === 'otro' && this.permisoSeleccionado.accionNueva) {
      accionFinal = this.permisoSeleccionado.accionNueva;
    }

    if (!moduloFinal || !accionFinal) {
      this.notificacionSnackbarService.error('Campos incompletos', 'Complete Modulo y Accion');
      return;
    }

    // Verificar si el nuevo permiso ya existe (solo si cambio modulo o accion)
    if (moduloFinal !== this.permisoSeleccionado.moduloOriginal ||
      accionFinal !== this.permisoSeleccionado.accionOriginal) {

      this.permisosPermisosService.verificarPermiso(moduloFinal, accionFinal).subscribe({
        next: (resp) => {
          if (resp.existe) {
            // Error fijo - NO se elimina automaticamente
            this.mensajeError = `El Permiso "${moduloFinal} - ${accionFinal}" Ya Existe`;
            this.notificacionSnackbarService.error('Permiso duplicado', this.mensajeError);
            // No hay setTimeout, el error se queda hasta que el usuario cambie algo
          } else {
            this.actualizarPermiso(moduloFinal, accionFinal);
          }
        },
        error: (err) => console.error(err)
      });
    } else {
      // No hubo cambios, guardar directamente
      this.actualizarPermiso(moduloFinal, accionFinal);
    }
  }


  /** Actualiza el permiso en el backend */
  actualizarPermiso(modulo: string, accion: string) {
    const moduloLimpio = this.limpiarTexto(modulo);
    const accionLimpia = this.limpiarTexto(accion);

    const permisoActualizado = {
      id: this.permisoSeleccionado.id,
      modulo: moduloLimpio,
      accion: accionLimpia
    };

    this.permisosPermisosService.actualizarPermiso(
      this.permisoSeleccionado.id,
      permisoActualizado
    ).subscribe({
      next: (resp) => {
        this.editando = false;
        this.cargarListaPermisos();
        this.cargarModulos();
        this.permisoSeleccionado = null;
        this.notificacionSnackbarService.success('Permiso actualizado', 'Los cambios se guardaron correctamente');
      },
      error: (err) => {
        this.notificacionSnackbarService.error('Error', err.error?.mensaje || 'No se pudo actualizar');
        console.error(err)
      }
    });
  }



  // ============================================
  // METODOS PARA ELIMINAR PERMISO
  // ============================================

  // ============================================
  // INACTIVAR / ACTIVAR PERMISO
  // ============================================

  confirmarInactivacionPermiso(permiso: any) {
    if (!this.permisoModuloService.puede('ADMIN', 'ELIMINAR')) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes inactivar permisos');
      return;
    }
    this.permisoAInactivar = permiso;
    this.esActivacion = false;
    this.mostrarModal = true;
  }

  confirmarActivacionPermiso(permiso: any) {
    if (!this.permisoModuloService.puede('ADMIN', 'ELIMINAR')) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes activar permisos');
      return;
    }
    this.permisoAInactivar = permiso;
    this.esActivacion = true;
    this.mostrarModal = true;
  }

  cancelarInactivacion() {
    this.mostrarModal = false;
    this.permisoAInactivar = null;
    this.esActivacion = false;
  }

  inactivarPermiso() {
    if (!this.permisoAInactivar) return;

    this.permisosPermisosService.inactivarPermiso(this.permisoAInactivar.id).subscribe({
      next: (mensaje: string) => {
        if (mensaje.includes('correctamente')) {
          this.notificacionSnackbarService.success('Permiso inactivado', mensaje);
        } else {
          this.notificacionSnackbarService.error('No se pudo inactivar', mensaje);
        }
        this.cargarListaPermisos();
        this.cancelarInactivacion();
      },
      error: (err) => {
        let msg = err.error?.mensaje || 'Error al inactivar permiso';
        this.notificacionSnackbarService.error('Error', msg);
        this.cancelarInactivacion();
      }
    });
  }

  activarPermiso() {
    if (!this.permisoAInactivar) return;

    this.permisosPermisosService.activarPermiso(this.permisoAInactivar.id).subscribe({
      next: (mensaje: string) => {
        if (mensaje.includes('correctamente')) {
          this.notificacionSnackbarService.success('Permiso activado', mensaje);
        } else {
          this.notificacionSnackbarService.error('No se pudo activar', mensaje);
        }
        this.cargarListaPermisos();
        this.cancelarInactivacion();
      },
      error: (err) => {
        let msg = err.error?.mensaje || 'Error al activar permiso';
        this.notificacionSnackbarService.error('Error', msg);
        this.cancelarInactivacion();
      }
    });
  }

  ejecutarAccionModal() {
    if (this.esActivacion) {
      this.activarPermiso();
    } else {
      this.inactivarPermiso();
    }
  }



  // ============================================
  // METODOS PARA VER ROLES POR PERMISO
  // ============================================

  /** Muestra los roles que tienen asignado este permiso */
  verRolesPorPermiso(permiso: any) {
    this.permisoSeleccionado = permiso;
    this.verPermisosxRol = true;
    this.editando = false;
    this.modoCrearPermiso = false;

    this.permisosPermisosService.obtenerRolesPorPermiso(permiso.id).subscribe({
      next: (data) => { this.rolesPorPermiso = data; },
      error: (err) => {
        this.notificacionSnackbarService.error('Error', 'No se pudieron cargar los roles');
        console.error(err);
      }
    });
  }


  /** Vuelve a la lista de permisos desde la vista de roles */
  volverListaPermisos() {
    this.verPermisosxRol = false;
    this.permisoSeleccionado = null;
    this.rolesPorPermiso = [];
  }



  // ============================================
  // METODOS PARA SELECTORES (Modulos y Acciones)
  // ============================================

  /** Maneja el cambio de modulo en el formulario de creacion */
  onModuloChange(modulo: string) {
    this.moduloSeleccionado = modulo;
    this.accionSeleccionada = '';
    this.accionesDisponibles = [];

    if (modulo) {
      this.permisosPermisosService.obtenerAccionesPorModulo(modulo).subscribe({
        next: (data) => {
          this.accionesDisponibles = data;
        },
        error: (err) => console.error(err)
      });
    }
  }

  /** Maneja el cambio de modulo en el formulario de edicion */
  onModuloChangeEditar(modulo: string) {
    if (modulo && modulo !== 'otro') {
      this.permisosPermisosService.obtenerAccionesPorModulo(modulo).subscribe({
        next: (data) => {
          this.accionesDisponiblesEditar = data;
        },
        error: (err) => console.error(err)
      });
    } else if (modulo === 'otro') {
      this.accionesDisponiblesEditar = [];
    }
  }




  // ============================================
  // METODOS DE LIMPIEZA DE ERRORES
  // ============================================

  limpiarError() {
    this.mensajeError = '';
  }



  // ============================================
  // METODOS DE UTILIDAD
  // ============================================

  /** Filtra los permisos segun el texto de busqueda */
  get permisosFiltrados() {
    if (!this.filtro) return this.permisos;

    return this.permisos.filter(permiso =>
      permiso.modulo.toLowerCase().includes(this.filtro.toLowerCase()) ||
      permiso.accion.toLowerCase().includes(this.filtro.toLowerCase())
    );
  }


  /** Cancela la accion actual o cierra el dialogo */

  accionCancelar() {
    if (!this.editando && !this.modoCrearPermiso) {
      this.dialog.close();
      return;
    }
    this.editando = false;
    this.modoCrearPermiso = false;
    this.permisoSeleccionado = null;
    this.mensajeError = '';
  }


  limpiarTexto(texto: string): string {
    if (!texto) return '';

    return texto
      .toUpperCase()                    // MAYUSCULAS en lugar de minusculas
      .trim()                           // Quitar espacios extremos
      .replace(/\s/g, '')               // QUITAR TODOS los espacios (no _)
      .replace(/[ÁÄÂÀ]/g, 'A')          // Acentos
      .replace(/[ÉËÊÈ]/g, 'E')
      .replace(/[ÍÏÎÌ]/g, 'I')
      .replace(/[ÓÖÔÒ]/g, 'O')
      .replace(/[ÚÜÛÙ]/g, 'U')
      .replace(/[Ñ]/g, 'N')
      .replace(/[^A-Z0-9_]/g, '');      // Solo letras, numeros y _
  }



  // ============================================
  // METODOS PARA INPUTS EN MAYUSCULA Y SIN ESPACIOS
  // ============================================

  onModuloEditarInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const limpio = input.value.toUpperCase().replace(/\s/g, '');
    input.value = limpio;
    this.permisoSeleccionado.modulo = limpio;
    this.filtrarModulosEditar();
  }

  onAccionEditarInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const limpio = input.value.toUpperCase().replace(/\s/g, '');
    input.value = limpio;
    this.permisoSeleccionado.accion = limpio;
    this.filtrarAccionesEditar();
  }

  onModuloNuevoInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const limpio = input.value.toUpperCase().replace(/\s/g, '');
    input.value = limpio;
    this.nuevoPermiso.moduloNuevo = limpio;
    this.filtrarModulosNuevos();
  }

  onAccionNuevaInput(event: Event) {
    const input = event.target as HTMLInputElement;
    const limpio = input.value.toUpperCase().replace(/\s/g, '');
    input.value = limpio;
    this.nuevoPermiso.accionNueva = limpio;
    this.filtrarAccionesPorModulo();
  }




  // ============================================
  // METODOS PARA AUTOCOMPLETADO
  // ============================================


  /** Filtra modulos existentes mientras escribe en "Nuevo Modulo" */
  filtrarModulosNuevos() {
    const texto = this.nuevoPermiso.moduloNuevo?.toLowerCase() || '';
    this.buscarModuloNuevoActivo = texto.length > 0;
    console.log('Buscando modulos:', texto);

    if (texto.length > 0) {
      // Filtrar modulos existentes que coincidan con lo que escribe
      this.modulosFiltradosNuevos = this.modulosDisponibles
        .filter(modulo => modulo.toLowerCase().includes(texto))
        .slice(0, 10); // Maximo 10 sugerencias
    } else {
      this.modulosFiltradosNuevos = [];
    }
  }


  /** Filtra acciones existentes para el modulo actual */
  filtrarAccionesPorModulo() {
    const texto = this.nuevoPermiso.accionNueva?.toLowerCase() || '';
    this.buscarAccionActivo = texto.length > 0;

    if (!texto.length) {
      this.accionesDisponiblesPorModulo = [];
      this.errorNuevaAccion = '';
      return;
    }

    const moduloActual = this.obtenerModuloActual();

    if (!moduloActual) {
      this.accionesDisponiblesPorModulo = [];
      return;
    }

    // Obtener acciones unicas que ya existen para este modulo
    const accionesExistentes = this.permisos
      .filter(p => p.modulo === moduloActual)
      .map(p => p.accion);

    // Filtrar acciones que coinciden con lo que escribe el usuario
    const accionesUnicas = [...new Set(accionesExistentes)];
    this.accionesDisponiblesPorModulo = accionesUnicas
      .filter(accion => accion.toLowerCase().includes(texto))
      .sort();

    // Verificar si la accion exacta ya existe
    const accionLimpia = this.limpiarTexto(texto);
    const yaExiste = accionesExistentes.some(a => a === accionLimpia);

    if (yaExiste && texto.trim() !== '') {
      this.errorNuevaAccion = `❌ La accion "${accionLimpia}" ya existe para el modulo "${moduloActual}"`;
    } else {
      this.errorNuevaAccion = '';
    }
  }

  /** Verifica si una accion ya existe en el modulo actual */
  existeAccionEnModulo(accion: string): boolean {
    // Obtener el modulo actual
    let moduloActual = '';

    if (this.nuevoPermiso.modulo === 'otro' && this.nuevoPermiso.moduloNuevo) {
      moduloActual = this.limpiarTexto(this.nuevoPermiso.moduloNuevo);
    } else if (this.nuevoPermiso.modulo && this.nuevoPermiso.modulo !== 'otro') {
      moduloActual = this.limpiarTexto(this.nuevoPermiso.modulo);
    }

    if (!moduloActual) return false;

    return this.permisos.some(p =>
      p.modulo === moduloActual &&
      p.accion === accion
    );
  }



  // ============================================
  // METODOS PARA AUTOCOMPLETADO - EDITAR
  // ============================================

  /** Obtiene el modulo actual en edicion */
  filtrarModulosEditar() {
    const texto = this.permisoSeleccionado?.modulo?.toLowerCase() || '';
    this.buscarModuloEditarActivo = texto.length > 0;

    if (texto.length > 0) {
      this.modulosFiltradosEditar = this.modulosDisponibles
        .filter(modulo => modulo.toLowerCase().includes(texto))
        .slice(0, 10);
    } else {
      this.modulosFiltradosEditar = [];
    }
  }

  /** Filtra acciones existentes mientras escribe en edicion */
  filtrarAccionesEditar() {
    const texto = this.permisoSeleccionado?.accion?.toLowerCase() || '';
    this.buscarAccionEditarActivo = texto.length > 0;

    if (texto.length > 0) {
      // Obtener acciones existentes de todos los modulos o del modulo actual
      const accionesExistentes = [...new Set(this.permisos.map(p => p.accion))];
      this.accionesFiltradasEditar = accionesExistentes
        .filter(accion => accion.toLowerCase().includes(texto))
        .slice(0, 10);
    } else {
      this.accionesFiltradasEditar = [];
    }
  }

  /** Verifica si una accion ya existe (excluyendo el permiso actual) */
  existeAccionEnEdicion(accion: string): boolean {
    return this.permisos.some(p =>
      p.id !== this.permisoSeleccionado?.id &&
      p.accion === accion
    );
  }

}
