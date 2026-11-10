import { Component, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { A11yModule } from "@angular/cdk/a11y";
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSelectModule } from '@angular/material/select';
import { ActivatedRoute, Router } from '@angular/router';
import { RegistroEmpleadoService } from '../../../arquitectura/servicio/registro/RegistroEmpleado.service';
import { ConsultarEmpleadoService } from '../../../arquitectura/servicio/consulta/ConsultarEmpleado.service';
import { EmpleadoRegistro } from '../../../arquitectura/interface/Registro/EmpleadoRegistro.interface';
import { EmpleadoLlamarDatos } from '../../../arquitectura/interface/LlamarDatos/EmpleadoRespuesta.interface';
import { AreaLlamarDatos } from '../../../arquitectura/interface/LlamarDatos/AreaRespuesta.interface';
import { CargoLlamarDatos } from '../../../arquitectura/interface/LlamarDatos/CargoRespuesta.interface';
import { NotificacionSnackbarService } from '../../../arquitectura/servicio/notificacion/notificacion-snackbar.service';

import { PermisoModuloService } from '../../../arquitectura/servicio/autenticacion/permiso-modulo.service';


@Component({
  selector: 'app-opc-empleado',
  imports: [MatIconModule, FormsModule, CommonModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatAutocompleteModule, MatSelectModule, A11yModule],
  templateUrl: './opc-empleado.component.html',
  styleUrl: './opc-empleado.component.css'
})
export class OpcEmpleadoComponent implements OnInit {

  // ========== DATOS PRINCIPALES ==========
  areas: AreaLlamarDatos[] = [];
  cargos: CargoLlamarDatos[] = [];

  // ========== MODELO DEL EMPLEADO ==========
  empleado: EmpleadoRegistro = {
    cedula: '',
    nombre: '',
    apellido: '',
    fechaIngreso: '',
    areaCodigo: 0,
    cargoCodigo: 0,
    activo: true,
    fechaRetiro: null
  };

  // ========== VARIABLES DE ESTADO ==========
  enviando = false;

  // ========== VARIABLES PARA MODALES ==========
  mostrarModalArea = false;
  nuevaAreaDescripcion = '';
  areasFiltradas: AreaLlamarDatos[] = [];

  mostrarModalCargo = false;
  cargoSeleccionadoId: number | null = null;
  todosLosCargos: CargoLlamarDatos[] = [];

  // ========== MODO EDICION ==========
  modoEdicion: boolean = false;
  cedulaOriginal: string = '';
  equipoSeleccionado: any = null;
  intentadoGuardar: boolean = false;

  // ========== VARIABLES PARA BUSCADOR ==========
  mostrarModalBuscarCedula: boolean = false;
  busquedaCedulaModal: string = '';
  resultadosBusquedaModal: EmpleadoLlamarDatos[] = [];
  buscandoModal: boolean = false;

  // ========== ASIGNACION ACTIVA ==========
  tieneAsignacionActiva: boolean = false;
  cargandoAsignacion: boolean = false;
  mostrarMensajeNoInactivar: boolean = false;

  // ========== CONTROL DE FECHA INGRESO AL REACTIVAR ==========
  fechaIngresoOriginal: string = '';
  fechaRetiroOriginal: string | null = null;
  activoOriginal: boolean = true;


  constructor(
    private registroEmpleadoService: RegistroEmpleadoService,
    private notificacionSnackbarService: NotificacionSnackbarService,
    private route: ActivatedRoute,
    private router: Router,
    private permisoModuloService: PermisoModuloService,
    private consultarEmpleadoService: ConsultarEmpleadoService
  ) { }


  // Propiedad para el permiso

  get puedeRegistrarAdmin(): boolean {
    return this.permisoModuloService.puede('ADMIN', 'REGISTRAR');
  }


  get puedeRegistrarGestion(): boolean {
    return this.permisoModuloService.puede('GESTION', 'REGISTRAR');
  }


  get puedeEditarGestion(): boolean {
    return this.permisoModuloService.puede('GESTION', 'EDITAR');
  }


  ngOnInit(): void {
    this.cargarAreas();
    this.cargarTodosLosCargos();

    // Verificar si viene una cedula en la URL para editar
    const cedulaParam = this.route.snapshot.paramMap.get('cedula');
    if (cedulaParam) {
      this.cargarEmpleadoParaEditar(cedulaParam);
    }
  }

  cargarAreas(): void {
    this.registroEmpleadoService.getAreas().subscribe({
      next: (data) => {
        this.areas = data;
      },
      error: (err) => {
        console.error('Error al cargar areas', err);
        this.notificacionSnackbarService.error('Error al cargar areas', 'No se pudo obtener la lista de areas');
      }
    });
  }


  onAreaChange(event: any): void {
    const valorSeleccionado = event.target.value;

    // Si selecciono la opcion de crear nueva area (valor 'new' como string)
    if (valorSeleccionado === 'new') {

      if (!this.puedeRegistrarAdmin) {
        this.notificacionSnackbarService.error('Sin permiso', 'No puedes crear areas');
        this.empleado.areaCodigo = 0;
        return;
      }

      this.abrirModalArea();
      // Restaurar el valor anterior del select a 0 (numero)
      this.empleado.areaCodigo = 0;
      return;
    }

    // Convertir a numero
    this.empleado.areaCodigo = Number(valorSeleccionado);

    // Cargar los cargos del area seleccionada
    this.cargos = [];
    this.empleado.cargoCodigo = 0;

    if (this.empleado.areaCodigo && this.empleado.areaCodigo !== 0) {
      this.registroEmpleadoService.getCargosPorArea(this.empleado.areaCodigo).subscribe({
        next: (data) => {
          this.cargos = data;
        },
        error: (err) => {
          console.error('Error al cargar cargos', err);
          this.notificacionSnackbarService.error('Error al cargar cargos', 'No se pudieron cargar los cargos para esta area');
        }
      });
    }
  }

  cargarTodosLosCargos(): void {
    this.registroEmpleadoService.getTodosLosCargos().subscribe({
      next: (data) => {
        this.todosLosCargos = data;
      },
      error: (err) => {
        console.error('Error al cargar todos los cargos', err);
        this.notificacionSnackbarService.error('Error', 'No se pudieron cargar los cargos');
      }
    });
  }


  onCargoChange(event: any): void {
    const valorSeleccionado = event.target.value;

    // Si selecciono la opcion de crear nuevo cargo
    if (valorSeleccionado === 'new') {

      if (!this.puedeRegistrarAdmin) {
        this.notificacionSnackbarService.error('Sin permiso', 'No puedes crear cargos');
        this.empleado.cargoCodigo = 0;
        return;
      }

      this.abrirModalCargo();
      // Restaurar el valor anterior del select a 0
      this.empleado.cargoCodigo = 0;
      return;
    }

    // Convertir a numero
    this.empleado.cargoCodigo = Number(valorSeleccionado);
  }

  onBusquedaEmpleadoInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const valorOriginal = input.value || '';

    // Convertir a mayusculas
    const valorMayus = valorOriginal.toUpperCase();

    // Si cambio, actualizar el DOM manteniendo el cursor
    if (valorOriginal !== valorMayus) {
      const pos = input.selectionStart ?? 0;
      input.value = valorMayus;
      input.setSelectionRange(pos, pos);
    }

    // Actualizar el modelo
    this.busquedaCedulaModal = valorMayus;

    // Ejecutar la busqueda
    this.buscarEmpleadosEnModal();
  }


  registrar(): void {

    if (!this.puedeRegistrarGestion) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes registrar empleados');
      return;
    }

    if (this.enviando) return;

    this.intentadoGuardar = true;


    if (!this.empleado.cedula || !this.empleado.nombre || !this.empleado.apellido ||
      !this.empleado.fechaIngreso || !this.empleado.areaCodigo || !this.empleado.cargoCodigo) {
      this.notificacionSnackbarService.warning('Campos incompletos', 'Todos los campos son obligatorios');
      return;
    }


    if (this.cedulaExisteExacta) {
      this.notificacionSnackbarService.warning('Cedula duplicada', 'Ya existe un empleado con esta cedula');
      return;
    }

    this.enviando = true;
    this.registroEmpleadoService.registrarEmpleado(this.empleado).subscribe({
      next: (respuesta: EmpleadoLlamarDatos) => {
        this.notificacionSnackbarService.success('Empleado registrado', `${respuesta.nombre} ${respuesta.apellido}`);
        this.intentadoGuardar = false;
        this.limpiarFormulario();
        this.enviando = false;
      },
      error: (err) => {
        console.error('Error al registrar', err);
        const mensaje = err.error?.message || 'Error en el servidor';
        this.notificacionSnackbarService.error('Error al registrar empleado', mensaje);
        this.enviando = false;
      }
    });
  }

  limpiarFormulario(): void {
    // Limpiar datos del empleado
    this.empleado = {
      cedula: '',
      nombre: '',
      apellido: '',
      fechaIngreso: '',
      areaCodigo: 0,
      cargoCodigo: 0,
      activo: true,
      fechaRetiro: null
    };
    // Limpiar listas
    this.cargos = [];
    // Resetear modo edicion
    this.modoEdicion = false;
    this.cedulaOriginal = '';
    // Limpiar variables de busqueda
    this.mostrarModalBuscarCedula = false;
    this.busquedaCedulaModal = ''; //
    this.resultadosBusquedaModal = [];
    this.intentadoGuardar = false;

    // Resetear asignacion
    this.tieneAsignacionActiva = false;
    this.cargandoAsignacion = false;

    this.fechaIngresoOriginal = '';
    this.fechaRetiroOriginal = null;
    this.activoOriginal = true;


    // Recargar areas
    this.cargarAreas();

  }

  // ========== METODOS PARA CREAR aREA ==========
  abrirModalArea(): void {

    if (!this.puedeRegistrarAdmin) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes crear areas');
      return;
    }

    this.mostrarModalArea = true;
    this.nuevaAreaDescripcion = '';
    this.areasFiltradas = [];
  }

  cerrarModalArea(): void {
    this.mostrarModalArea = false;
    this.nuevaAreaDescripcion = '';
    this.areasFiltradas = [];
  }

  filtrarAreas(): void {
    const texto = this.nuevaAreaDescripcion?.toLowerCase() || '';

    if (texto.length > 0) {
      this.areasFiltradas = this.areas
        .filter(area => area.descripcion.toLowerCase().includes(texto))
        .slice(0, 10); // Maximo 10 sugerencias
    } else {
      this.areasFiltradas = [];
    }
  }

  seleccionarAreaExistente(event: any): void {
    const areaSeleccionada = this.areas.find(
      a => a.descripcion === event.option.value
    );

    if (areaSeleccionada) {
      this.notificacionSnackbarService.info('area existente',
        `El area "${areaSeleccionada.descripcion}" ya existe. Se ha seleccionado automaticamente.`);
      this.empleado.areaCodigo = areaSeleccionada.codigo;
      this.cerrarModalArea();

      // Cargar cargos del area seleccionada
      this.cargos = [];
      this.empleado.cargoCodigo = 0;
      this.registroEmpleadoService.getCargosPorArea(areaSeleccionada.codigo).subscribe({
        next: (data) => {
          this.cargos = data;
        },
        error: (err) => console.error('Error al cargar cargos', err)
      });
    }
  }

  crearArea(): void {

    if (!this.puedeRegistrarAdmin) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes crear areas');
      return;
    }

    if (!this.nuevaAreaDescripcion.trim()) {
      this.notificacionSnackbarService.warning('Campo requerido', 'Ingrese la descripcion del area');
      return;
    }

    // Verificar si ya existe exactamente igual
    const areaExistente = this.areas.find(
      a => a.descripcion.toLowerCase() === this.nuevaAreaDescripcion.toLowerCase()
    );

    if (areaExistente) {
      this.notificacionSnackbarService.info('area existente',
        `El area "${areaExistente.descripcion}" ya existe. Se ha seleccionado automaticamente.`);
      this.empleado.areaCodigo = areaExistente.codigo;
      this.cerrarModalArea();
      return;
    }

    // Crear nueva area
    this.registroEmpleadoService.crearArea(this.nuevaAreaDescripcion).subscribe({
      next: (nuevaArea: AreaLlamarDatos) => {
        this.areas.push(nuevaArea);
        this.empleado.areaCodigo = nuevaArea.codigo;
        this.notificacionSnackbarService.success('area creada', `area "${nuevaArea.descripcion}" creada exitosamente`);
        this.cerrarModalArea();

        // Recargar cargos
        this.cargos = [];
        this.empleado.cargoCodigo = 0;
        this.registroEmpleadoService.getCargosPorArea(nuevaArea.codigo).subscribe({
          next: (data) => this.cargos = data,
          error: (err) => console.error('Error al cargar cargos', err)
        });
      },
      error: (err) => {
        const mensaje = err.error?.message || 'Error al crear el area';
        this.notificacionSnackbarService.error('Error', mensaje);
      }
    });
  }




  // ========== METODOS PARA CREAR CARGO ==========
  abrirModalCargo(): void {

    if (!this.puedeRegistrarAdmin) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes crear cargos');
      return;
    }


    if (!this.empleado.areaCodigo || this.empleado.areaCodigo === 0) {
      this.notificacionSnackbarService.warning('area requerida', 'Primero debe seleccionar un area');
      return;
    }

    // Recargar lista actualizada de cargos
    this.cargarTodosLosCargos();

    this.mostrarModalCargo = true;
    this.cargoSeleccionadoId = null;
  }

  cerrarModalCargo(): void {
    this.mostrarModalCargo = false;
    this.cargoSeleccionadoId = null;
  }

  asignarCargoSeleccionado(): void {

    if (!this.puedeRegistrarAdmin) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes crear cargos');
      return;
    }

    if (!this.cargoSeleccionadoId) {
      this.notificacionSnackbarService.warning('Seleccion requerida', 'Debe seleccionar un cargo');
      return;
    }

    const cargoSeleccionado = this.todosLosCargos.find(c => c.codigo === this.cargoSeleccionadoId);

    if (!cargoSeleccionado) {
      this.notificacionSnackbarService.error('Error', 'Cargo no encontrado');
      return;
    }

    // Verificar si ya esta asociado a esta area
    const yaAsociado = this.cargos.some(c => c.codigo === cargoSeleccionado.codigo);

    if (yaAsociado) {
      this.notificacionSnackbarService.info('Cargo ya asociado',
        `El cargo "${cargoSeleccionado.descripcion}" ya esta en esta area.`);
      this.empleado.cargoCodigo = cargoSeleccionado.codigo;
      this.cerrarModalCargo();
      return;
    }

    // Asociar el cargo al area actual
    this.registroEmpleadoService.crearCargo(cargoSeleccionado.descripcion, this.empleado.areaCodigo).subscribe({
      next: (resp: any) => {
        // Agregar a la lista local si no existe
        if (!this.cargos.some(c => c.codigo === cargoSeleccionado.codigo)) {
          this.cargos.push(cargoSeleccionado);
          this.cargos.sort((a, b) => a.descripcion.localeCompare(b.descripcion));
        }
        this.empleado.cargoCodigo = cargoSeleccionado.codigo;
        this.notificacionSnackbarService.success('Cargo asignado',
          `Cargo "${cargoSeleccionado.descripcion}" asignado al area`);
        this.cerrarModalCargo();
      },
      error: (err) => {
        console.error('Error al asignar cargo', err);
        this.notificacionSnackbarService.error('Error', 'No se pudo asignar el cargo');
      }
    });
  }

  // Metodo para obtener el nombre del area seleccionada
  obtenerNombreArea(): string {
    if (!this.empleado.areaCodigo || this.empleado.areaCodigo === 0) {
      return 'No seleccionada';
    }

    const area = this.areas.find(a => a.codigo === this.empleado.areaCodigo);
    return area ? area.descripcion : 'area no encontrada';
  }

  obtenerNombreCargoSeleccionado(): string {
    if (!this.cargoSeleccionadoId) return '';
    const cargo = this.todosLosCargos.find(c => c.codigo === this.cargoSeleccionadoId);
    return cargo ? cargo.descripcion : '';
  }



  // ========== CARGAR EMPLEADO PARA EDITAR ==========

  cargarEmpleadoParaEditar(cedula: string): void {
    this.registroEmpleadoService.obtenerEmpleado(cedula).subscribe({
      next: (empleado: EmpleadoLlamarDatos) => {
        this.modoEdicion = true;
        this.cedulaOriginal = empleado.cedula;

        this.empleado.cedula = empleado.cedula;
        this.empleado.nombre = empleado.nombre;
        this.empleado.apellido = empleado.apellido;
        this.empleado.fechaIngreso = empleado.fechaIngreso;
        this.empleado.areaCodigo = empleado.area?.codigo || 0;
        this.empleado.cargoCodigo = empleado.cargo?.codigo || 0;
        this.empleado.activo = empleado.activo;

        this.empleado.fechaRetiro = empleado.fechaRetiro || null;
        this.fechaIngresoOriginal = empleado.fechaIngreso;
        this.activoOriginal = empleado.activo;
        this.fechaRetiroOriginal = empleado.fechaRetiro || null;

        //Consultar asignacion activa
        this.verificarAsignacionActiva(empleado.cedula);




        // Cargar cargos del area seleccionada
        if (this.empleado.areaCodigo && this.empleado.areaCodigo !== 0) {
          this.registroEmpleadoService.getCargosPorArea(this.empleado.areaCodigo).subscribe({
            next: (data) => {
              this.cargos = data;
            },
            error: (err) => console.error('Error al cargar cargos', err)
          });
        }

        this.notificacionSnackbarService.info('Modo edicion', `Editando: ${empleado.nombre} ${empleado.apellido}`);
      },
      error: (error) => {
        this.notificacionSnackbarService.error('Error', 'No se pudo cargar el empleado');
        this.router.navigate(['/empleados']);
      }
    });
  }


  // ========== EDITAR EMPLEADO ==========
  editar(): void {

    if (!this.puedeEditarGestion) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes editar empleados');
      return;
    }

    if (this.enviando) return;

    this.intentadoGuardar = true;

    if (!this.empleado.nombre || !this.empleado.apellido ||
      !this.empleado.fechaIngreso || !this.empleado.areaCodigo || !this.empleado.cargoCodigo) {
      this.notificacionSnackbarService.warning('Campos incompletos', 'Todos los campos son obligatorios');
      return;
    }


    // No inactivar con asignacion activa
    if (this.tieneAsignacionActiva && !this.empleado.activo) {
      this.notificacionSnackbarService.warning(
        'No se puede inactivar',
        'El empleado tiene una asignacion activa.'
      );
      return;
    }

    // Si esta inactivo, la fecha de retiro es obligatoria
    if (!this.empleado.activo && !this.empleado.fechaRetiro) {
      this.notificacionSnackbarService.warning(
        'Fecha requerida',
        'Debe indicar la fecha de retiro al inactivar el empleado.'
      );
      return;
    }

    this.enviando = true;

    this.registroEmpleadoService.editarEmpleado(this.cedulaOriginal, this.empleado).subscribe({
      next: (respuesta: EmpleadoLlamarDatos) => {
        this.notificacionSnackbarService.success('Empleado actualizado', `${respuesta.nombre} ${respuesta.apellido}`);
        this.intentadoGuardar = false;
        this.limpiarFormulario();
        this.enviando = false;
      },
      error: (err) => {
        console.error('Error al actualizar', err);
        const mensaje = err.error?.message || 'Error en el servidor';
        this.notificacionSnackbarService.error('Error al actualizar empleado', mensaje);
        this.enviando = false;
      }
    });
  }

  // ========== METODOS PARA BUSCADOR DE CEDULA ==========

  //abrir modal
  abrirModalBuscarCedula(): void {

    if (!this.puedeEditarGestion) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes editar empleados');
      return;
    }

    this.mostrarModalBuscarCedula = true;
    this.busquedaCedulaModal = '';
    this.resultadosBusquedaModal = [];
  }

  // Cerrar modal
  cerrarModalBuscarCedula(): void {
    this.mostrarModalBuscarCedula = false;
    this.busquedaCedulaModal = '';
    this.resultadosBusquedaModal = [];
  }


  // Buscar empleados en el modal
  buscarEmpleadosEnModal(): void {
    if (!this.busquedaCedulaModal || this.busquedaCedulaModal.length < 2) {
      this.resultadosBusquedaModal = [];
      return;
    }

    this.buscandoModal = true;

    // Un solo metodo que busca en cedula, nombre y apellido
    this.registroEmpleadoService.buscarEmpleados(this.busquedaCedulaModal).subscribe({
      next: (empleados) => {
        this.resultadosBusquedaModal = empleados;
        this.buscandoModal = false;
      },
      error: (err) => {
        console.error('Error al buscar empleados', err);
        this.resultadosBusquedaModal = [];
        this.buscandoModal = false;
        this.notificacionSnackbarService.error('Error', 'No se pudieron buscar los empleados');
      }
    });
  }

  // Seleccionar empleado desde el modal y cargar en el formulario
  seleccionarEmpleadoDelModal(empleado: EmpleadoLlamarDatos): void {

    if (!this.puedeEditarGestion) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes editar empleados');
      return;
    }

    this.modoEdicion = true;
    this.cedulaOriginal = empleado.cedula;

    this.empleado.cedula = empleado.cedula;
    this.empleado.nombre = empleado.nombre;
    this.empleado.apellido = empleado.apellido;
    this.empleado.fechaIngreso = empleado.fechaIngreso;
    this.empleado.areaCodigo = empleado.area?.codigo || 0;
    this.empleado.cargoCodigo = empleado.cargo?.codigo || 0;
    this.empleado.activo = empleado.activo;

    this.empleado.fechaRetiro = empleado.fechaRetiro || null;
    this.fechaIngresoOriginal = empleado.fechaIngreso;
    this.activoOriginal = empleado.activo;
    this.fechaRetiroOriginal = empleado.fechaRetiro || null;
    this.cargos = [];

    this.verificarAsignacionActiva(empleado.cedula);


    // Cargar cargos del area seleccionada
    if (this.empleado.areaCodigo && this.empleado.areaCodigo !== 0) {
      this.registroEmpleadoService.getCargosPorArea(this.empleado.areaCodigo).subscribe({
        next: (data) => {
          this.cargos = data;
        },
        error: (err) => console.error('Error al cargar cargos', err)
      });
    }

    // Mensaje de exito al seleccionar usuario
    this.notificacionSnackbarService.success('Usuario seleccionado', `${empleado.nombre} ${empleado.apellido}`);

    this.cerrarModalBuscarCedula();
  }

  limpiarFormularioEditar(): void {
    this.limpiarFormulario();

    // Mensaje de exito al limpiar formulario
    this.notificacionSnackbarService.info('Formulario limpiado',
      'Todos los campos han sido restablecidos');
  }




  // ========== CAMBIO DE ESTADO (con bloqueo si tiene asignacion) ==========
  onEstadoChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const estabaInactivo = !this.empleado.activo;
    this.empleado.activo = input.checked;

    if (this.empleado.activo) {
      // Se activa → limpiar fechaRetiro (la original se conserva en fechaRetiroOriginal)
      this.empleado.fechaRetiro = null;

      if (estabaInactivo) {
        // Viene de INACTIVO → decidir que hacer con fechaIngreso
        if (this.activoOriginal) {
          // Estaba ACTIVO en BD → restaurar fecha original
          this.empleado.fechaIngreso = this.fechaIngresoOriginal;
        } else {
          // Estaba INACTIVO en BD → borrar para obligar a poner nueva
          this.empleado.fechaIngreso = '';
        }
      }
    } else {
      // Se inactiva → si venia INACTIVO de BD, restaurar la fecha de retiro original
      if (!this.activoOriginal && this.fechaRetiroOriginal) {
        this.empleado.fechaRetiro = this.fechaRetiroOriginal;
      }
    }
  }



  // ============ COINCIDENCIAS CEDULA ============


  onCedulaInput(event: Event): void {
    const input = event.target as HTMLInputElement;

    //Quitar todo lo que no sea numero
    const soloNumeros = input.value.replace(/\D/g, '');

    // Actualizar el modelo y el input (por si escribio letras)
    this.empleado.cedula = soloNumeros;
    input.value = soloNumeros;

    //Llamar a la busqueda de coincidencias
    this.buscarCoincidenciasCedula();
  }

  get coincidenciasCedula(): any[] {
    if (!this.empleado.cedula || this.empleado.cedula.length < 2) {
      return [];
    }

    const texto = this.empleado.cedula.toLowerCase().trim();

    // Si estamos en modo edicion, no mostrar sugerencias
    if (this.modoEdicion) {
      return [];
    }

    return this.resultadosBusquedaModal
      .filter(emp => (emp.cedula || '').toLowerCase().includes(texto))
      .slice(0, 5);
  }

  get cedulaExisteExacta(): boolean {
    if (!this.empleado.cedula || this.modoEdicion) return false;
    const texto = this.empleado.cedula.toLowerCase().trim();
    if (!texto) return false;

    return this.resultadosBusquedaModal.some(emp =>
      (emp.cedula || '').toLowerCase() === texto
    );
  }

  esCoincidenciaExactaCedula(item: any): boolean {
    if (!this.empleado.cedula || this.modoEdicion) return false;
    const texto = this.empleado.cedula.toLowerCase().trim();
    return (item.cedula || '').toLowerCase() === texto;
  }


  buscarCoincidenciasCedula(): void {
    const texto = this.empleado.cedula?.trim() || '';

    // Si estamos en edicion, no buscar
    if (this.modoEdicion) {
      this.resultadosBusquedaModal = [];
      return;
    }

    if (texto.length < 2) {
      this.resultadosBusquedaModal = [];
      return;
    }

    this.registroEmpleadoService.buscarEmpleados(texto).subscribe({
      next: (empleados) => {
        this.resultadosBusquedaModal = empleados;
      },
      error: () => {
        this.resultadosBusquedaModal = [];
      }
    });
  }


  // ========== VERIFICAR ASIGNACION ACTIVA ==========
  verificarAsignacionActiva(cedula: string): void {
    this.cargandoAsignacion = true;
    this.consultarEmpleadoService.tieneAsignacionActiva(cedula).subscribe({
      next: (tiene) => {
        this.tieneAsignacionActiva = tiene;
        this.cargandoAsignacion = false;

        // Si tiene asignacion activa, forzar estado ACTIVO
        if (tiene) {
          this.empleado.activo = true;
        }
      },
      error: (err) => {
        console.error('Error al verificar asignacion activa', err);
        this.tieneAsignacionActiva = false;
        this.cargandoAsignacion = false;
      }
    });
  }

}
