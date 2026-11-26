import { Component, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { RegistroCatalogoService } from '../../../arquitectura/servicio/registro/RegistroCatalogo.service';
import { TipoLlamarDatos } from '../../../arquitectura/interface/LlamarDatos/DispositivoTecnologico_Tipo.interface';
import { MarcaLlamarDatos } from '../../../arquitectura/interface/LlamarDatos/DispositivoTecnologico_Marca.interface';
import { ModeloLlamarDatos } from '../../../arquitectura/interface/LlamarDatos/DispositivoTecnologico_Modelo.interface';
import { SOLlamarDatos } from '../../../arquitectura/interface/LlamarDatos/SistemaOperativo.interface';
import { VersionSOLlamarDatos } from '../../../arquitectura/interface/LlamarDatos/SistemaOperativo_Version.interface';
import { NotificacionSnackbarService } from '../../../arquitectura/servicio/notificacion/notificacion-snackbar.service';

import { RegistroDispositivoService } from '../../../arquitectura/servicio/registro/registroDispositivo.service';
import { DispositivoMovilRegistro } from './../../../arquitectura/interface/Registro/DispositivoMovilRegistro.interface';
import { DispositivoMovilLlamarDatos } from '../../../arquitectura/interface/LlamarDatos/DispositivoMovil.interface';

import { PermisoModuloService } from '../../../arquitectura/servicio/autenticacion/permiso-modulo.service';
import { ConsultarAsignacionesService } from '../../../arquitectura/servicio/consulta/ConsultarAsignaciones.service';



@Component({
  selector: 'app-opc-dispositivo',
  imports: [CommonModule, FormsModule, MatIconModule, MatFormFieldModule, MatInputModule, MatButtonModule, MatAutocompleteModule],
  templateUrl: './opc-dispositivo.component.html',
  styleUrl: './opc-dispositivo.component.css'
})
export class OpcDispositivoComponent implements OnInit {

  // DISPOSITIVO MOVIL
  private readonly CATALOGO_DISPOSITIVO_MOVIL_ID = 2;

  // LISTAS
  tipos: TipoLlamarDatos[] = [];
  marcas: MarcaLlamarDatos[] = [];
  modelos: ModeloLlamarDatos[] = [];
  imagenModeloSeleccionado: SafeResourceUrl = '';
  sistemasOperativos: SOLlamarDatos[] = [];
  versionesSO: VersionSOLlamarDatos[] = [];

  // Variables para guardar la seleccion actual del usuario
  serial: string = '';
  plaqueta: string = '';
  facturaCompra: string = '';
  fechaCompra: string = '';
  descripcion: string = '';
  estado: string = '';
  pulgadas: string = '';
  ram: string = '';
  almacenamiento: string = '';
  imei1: string = '';
  imei2: string = '';
  procesador: string = '';
  activo: boolean = true;


  // SELECCIONES
  tipoSeleccionado: TipoLlamarDatos | null = null;
  marcaSeleccionada: MarcaLlamarDatos | null = null;
  modeloSeleccionado: ModeloLlamarDatos | null = null;
  soSeleccionado: SOLlamarDatos | null = null;
  versionSOSeleccionada: VersionSOLlamarDatos | null = null;

  // ========== VARIABLES PARA MODAL DE MARCA ==========
  mostrarModalMarca = false;
  nuevaMarcaDescripcion = '';
  marcasFiltradas: MarcaLlamarDatos[] = [];
  todasLasMarcas: MarcaLlamarDatos[] = [];

  // =========== VARIABLES DE ESTADO ==============
  enviando = false;
  intentadoGuardar = false;

  // ========== VARIABLES PARA MODAL DE MODELO ==========
  mostrarModalModelo = false;
  nuevaModeloDescripcion = '';
  modelosFiltrados: ModeloLlamarDatos[] = [];
  todasLasModelo: ModeloLlamarDatos[] = [];

  // ========== VARIABLES PARA MODAL DE VERSION SO ==========
  mostrarModalVersionSO = false;
  nuevaVersionSODescripcion = '';
  versionesFiltradas: VersionSOLlamarDatos[] = [];
  todasLasVersionesSo: VersionSOLlamarDatos[] = [];

  // ========== MODO EDICIoN ==========
  modoEdicion: boolean = false;
  serialOriginal: string = '';
  equipoSeleccionado: any = null;
  estadoOriginal: string = '';
  descripcionOriginal: string = '';

  // ========== VARIABLES PARA BUSCADOR ==========
  mostrarModalBuscarDispositivo: boolean = false;
  busquedaDispositivoModal: string = '';
  resultadosBusquedaModal: DispositivoMovilLlamarDatos[] = [];
  buscandoModal: boolean = false;

  dispositivoEnUso: boolean = false;
  tamanoPulgadasReal: number | null = null;


  constructor(
    private registroCatalogoService: RegistroCatalogoService,
    private sanitizer: DomSanitizer,
    private notificacionSnackbarService: NotificacionSnackbarService,
    private registroDispositivoService: RegistroDispositivoService,
    private permisoModuloService: PermisoModuloService,
    private consultarAsignacionesService: ConsultarAsignacionesService
  ) { }


  // Propiedad para el permiso

  get puedeRegistrarAdmin(): boolean {
    return this.permisoModuloService.puede('ADMIN', 'REGISTRAR');
  }

  get puedeVisualizarGestion(): boolean {
    return this.permisoModuloService.puede('GESTION', 'VISUALIZAR');
  }

  get puedeRegistrarGestion(): boolean {
    return this.permisoModuloService.puede('GESTION', 'REGISTRAR');
  }

  get puedeEditarRegistro(): boolean {
    return this.permisoModuloService.puede('GESTION', 'EDITAR');
  }




  ngOnInit(): void {
    this.cargarDatosIniciales();
  }

  cargarDatosIniciales(): void {

    const catalogoId = this.CATALOGO_DISPOSITIVO_MOVIL_ID;

    // TIPOS
    this.registroCatalogoService
      .getTiposPorCatalogo(catalogoId)
      .subscribe(data => this.tipos = data);

    // SO
    this.registroCatalogoService
      .getSistemasOperativosPorCatalogo(catalogoId)
      .subscribe(data => this.sistemasOperativos = data);
  }

  // CAMBIO TIPO
  onTipoChange(): void {

    this.marcas = [];
    this.modelos = [];

    this.marcaSeleccionada = null;
    this.modeloSeleccionado = null;

    this.imagenModeloSeleccionado = '';

    if (this.tipoSeleccionado) {

      this.registroCatalogoService
        .getMarcasPorTipo(this.tipoSeleccionado.codigo)
        .subscribe(data => {
          this.marcas = data;
        });

    }
  }

  // Al cambiar marca, carga modelos correspondientes
  onMarcaChange(): void {
    // Si selecciono "NUEVA MARCA"
    if (this.marcaSeleccionada === ('new' as any)) {

      if (!this.puedeRegistrarAdmin) {
        this.notificacionSnackbarService.error('Sin permiso', 'No puedes crear marcas');
        this.marcaSeleccionada = null;
        return;
      }

      this.abrirModalMarca();
      this.marcaSeleccionada = null;
      return;
    }

    this.modelos = [];
    this.modeloSeleccionado = null;
    this.imagenModeloSeleccionado = '';

    if (this.marcaSeleccionada && this.tipoSeleccionado) {
      this.registroCatalogoService.getModelosPorMarcaYTipo(
        this.marcaSeleccionada.codigo,
        this.tipoSeleccionado.codigo
      ).subscribe(data => {
        this.modelos = data;
      });
    }
  }

  // Cuando cambia el modelo, actualizar la imagen
  onModeloChange(): void {
    // Si selecciono "NUEVO MODELO"
    if (this.modeloSeleccionado === ('new' as any)) {

      if (!this.puedeRegistrarAdmin) {
        this.notificacionSnackbarService.error('Sin permiso', 'No puedes crear modelos');
        this.modeloSeleccionado = null;
        return;
      }

      this.abrirModalModelo();
      this.modeloSeleccionado = null;
      return;
    }

    if (this.modeloSeleccionado && this.modeloSeleccionado.rutaImagen) {
      let urlLimpia = this.modeloSeleccionado.rutaImagen.split('&token=')[0];
      this.imagenModeloSeleccionado = this.sanitizer.bypassSecurityTrustResourceUrl(urlLimpia);
    } else {
      this.imagenModeloSeleccionado = '';
    }
  }

  // Al cambiar SO, carga versiones correspondientes
  onSOChange(): void {
    this.versionesSO = [];
    this.versionSOSeleccionada = null;
    if (this.soSeleccionado) {
      this.registroCatalogoService.getVersionesPorSO(this.soSeleccionado.codigo).subscribe(data => this.versionesSO = data);
    }
  }

  // Al cambiar version SO
  onVersionSOChange(): void {
    // Si selecciono "NUEVA VERSION"
    if (this.versionSOSeleccionada === ('new' as any)) {

      if (!this.puedeRegistrarAdmin) {
        this.notificacionSnackbarService.error('Sin permiso', 'No puedes crear versiones de SO');
        this.versionSOSeleccionada = null;
        return;
      }

      this.abrirModalVersionSO();
      this.versionSOSeleccionada = null;
      return;
    }

    // Aqui puedes agregar logica adicional si es necesario
    // Por ejemplo, validar o cargar algo cuando se selecciona una version existente
    if (this.versionSOSeleccionada) {
      console.log('Version seleccionada:', this.versionSOSeleccionada);
    }
  }

  // ========== MÉTODOS PARA MODAL DE MARCA ==========

  // Abrir modal
  abrirModalMarca(): void {

    if (!this.puedeRegistrarAdmin) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes crear marcas');
      return;
    }

    if (!this.tipoSeleccionado) {
      this.notificacionSnackbarService.warning('Tipo requerido', 'Primero debe seleccionar un tipo');
      return;
    }
    this.mostrarModalMarca = true;
    this.nuevaMarcaDescripcion = '';
    this.marcasFiltradas = [];
  }

  // Cerrar modal
  cerrarModalMarca(): void {
    this.mostrarModalMarca = false;
    this.nuevaMarcaDescripcion = '';
    this.marcasFiltradas = [];
  }

  // Filtrar marcas existentes en el tipo seleccionado
  filtrarMarcas(): void {
    const texto = this.nuevaMarcaDescripcion?.toLowerCase() || '';

    if (texto.length > 0) {
      // Filtrar SOLO las marcas del tipo seleccionado
      this.marcasFiltradas = this.marcas
        .filter(marca => marca.descripcion.toLowerCase().includes(texto))
        .slice(0, 10);
    } else {
      this.marcasFiltradas = [];
    }
  }


  // Seleccionar una marca existente
  seleccionarMarcaExistente(event: any): void {
    const marcaSeleccionada = this.marcas.find(
      m => m.descripcion === event.option.value
    );

    if (marcaSeleccionada) {
      this.notificacionSnackbarService.info('Marca existente',
        `La marca "${marcaSeleccionada.descripcion}" ya existe en ${this.tipoSeleccionado?.descripcion}. Se ha seleccionado automaticamente.`);
      this.marcaSeleccionada = marcaSeleccionada;
      this.cerrarModalMarca();
    }
  }


  // Crear marca
  crearMarca(): void {

    if (!this.puedeRegistrarAdmin) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes crear marcas');
      return;
    }

    if (!this.nuevaMarcaDescripcion.trim()) {
      this.notificacionSnackbarService.warning('Campo requerido', 'Ingrese el nombre de la marca');
      return;
    }

    if (!this.tipoSeleccionado) {
      this.notificacionSnackbarService.warning('Tipo requerido', 'Seleccione un tipo primero');
      return;
    }

    // Verificar si ya existe en el tipo actual
    const marcaExistente = this.marcas.find(
      m => m.descripcion.toLowerCase() === this.nuevaMarcaDescripcion.toLowerCase()
    );

    if (marcaExistente) {
      this.notificacionSnackbarService.info('Marca existente',
        `La marca "${marcaExistente.descripcion}" ya existe en ${this.tipoSeleccionado?.descripcion}.`);
      this.marcaSeleccionada = marcaExistente;
      this.cerrarModalMarca();
      return;
    }

    // Crear nueva marca en el backend
    this.registroCatalogoService.crearMarca(
      this.nuevaMarcaDescripcion,
      this.tipoSeleccionado.codigo
    ).subscribe({
      next: (nuevaMarca: MarcaLlamarDatos) => {
        // Agregar a la lista de marcas del tipo actual
        this.marcas.push(nuevaMarca);
        this.marcas.sort((a, b) => a.descripcion.localeCompare(b.descripcion));
        // Seleccionar la nueva marca
        this.marcaSeleccionada = nuevaMarca;
        this.notificacionSnackbarService.success('Marca creada',
          `Marca "${nuevaMarca.descripcion}" creada exitosamente`);
        this.cerrarModalMarca();
      },
      error: (err) => {
        const mensaje = err.error?.message || 'Error al crear la marca';
        this.notificacionSnackbarService.error('Error', mensaje);
      }
    });
  }




  // ========== MÉTODOS PARA MODAL DE MODELO ==========

  // Abrir modal
  abrirModalModelo(): void {

    if (!this.puedeRegistrarAdmin) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes crear modelos');
      return;
    }

    if (!this.tipoSeleccionado) {
      this.notificacionSnackbarService.warning('Tipo requerido', 'Primero debe seleccionar un tipo');
      return;
    }
    if (!this.marcaSeleccionada) {
      this.notificacionSnackbarService.warning('Marca requerida', 'Primero debe seleccionar una marca');
      return;
    }
    this.mostrarModalModelo = true;
    this.nuevaModeloDescripcion = '';
    this.modelosFiltrados = [];
  }

  // Cerrar modal
  cerrarModalModelo(): void {
    this.mostrarModalModelo = false;
    this.nuevaModeloDescripcion = '';
    this.modelosFiltrados = [];
  }


  // Filtrar modelo existentes en el tipo seleccionado
  filtrarModelos(): void {
    const texto = this.nuevaModeloDescripcion?.toLowerCase() || '';

    if (texto.length > 0) {
      // Filtrar SOLO las modelo del tipo seleccionado
      this.modelosFiltrados = this.modelos
        .filter(modelo => modelo.descripcion.toLowerCase().includes(texto))
        .slice(0, 10);
    } else {
      this.modelosFiltrados = [];
    }
  }


  // Seleccionar una modelo existente
  seleccionarModeloExistente(event: any): void {
    const modeloSeleccionado = this.modelos.find(
      m => m.descripcion === event.option.value
    );

    if (modeloSeleccionado) {
      this.notificacionSnackbarService.info('Modelo existente',
        `El modelo "${modeloSeleccionado.descripcion}" ya existe. Se ha seleccionado automaticamente.`);
      this.modeloSeleccionado = modeloSeleccionado;
      this.cerrarModalModelo();
    }
  }

  // Crear Modelo
  crearModelo(): void {

    if (!this.puedeRegistrarAdmin) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes crear modelos');
      return;
    }

    if (!this.nuevaModeloDescripcion.trim()) {
      this.notificacionSnackbarService.warning('Campo requerido', 'Ingrese el nombre del modelo');
      return;
    }

    if (!this.tipoSeleccionado) {
      this.notificacionSnackbarService.warning('Tipo requerido', 'Primero debe seleccionar un tipo');
      return;
    }

    if (!this.marcaSeleccionada) {
      this.notificacionSnackbarService.warning('Marca requerida', 'Primero debe seleccionar una marca');
      return;
    }

    // Verificar si ya existe en la lista actual de modelos
    const modeloExistente = this.modelos.find(
      m => m.descripcion.toLowerCase() === this.nuevaModeloDescripcion.toLowerCase()
    );

    if (modeloExistente) {
      this.notificacionSnackbarService.info('Modelo existente',
        `El modelo "${modeloExistente.descripcion}" ya existe para ${this.marcaSeleccionada?.descripcion} - ${this.tipoSeleccionado?.descripcion}.`);
      this.modeloSeleccionado = modeloExistente;
      this.cerrarModalModelo();
      return;
    }

    // Crear nuevo modelo en el backend
    this.registroCatalogoService.crearModelo(
      this.nuevaModeloDescripcion.toUpperCase(),
      this.tipoSeleccionado.codigo,
      this.marcaSeleccionada.codigo
    ).subscribe({
      next: (nuevoModelo: ModeloLlamarDatos) => {
        // Agregar a la lista de modelos
        this.modelos.push(nuevoModelo);
        this.modelos.sort((a, b) => a.descripcion.localeCompare(b.descripcion));
        // Seleccionar el nuevo modelo
        this.modeloSeleccionado = nuevoModelo;
        this.notificacionSnackbarService.success('Modelo creado',
          `Modelo "${nuevoModelo.descripcion}" creado exitosamente`);
        this.cerrarModalModelo();
      },
      error: (err) => {
        const mensaje = err.error?.message || 'Error al crear el modelo';
        this.notificacionSnackbarService.error('Error', mensaje);
      }
    });
  }



  // ========== MÉTODOS PARA MODAL DE VERSION SO ==========

  // Abrir modal
  abrirModalVersionSO(): void {

    if (!this.puedeRegistrarAdmin) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes crear versiones');
      return;
    }

    if (!this.soSeleccionado) {
      this.notificacionSnackbarService.warning('SO requerido', 'Primero debe seleccionar un Sistema Operativo');
      return;
    }
    this.mostrarModalVersionSO = true;
    this.nuevaVersionSODescripcion = '';
    this.versionesFiltradas = [];
  }

  // Cerrar modal
  cerrarModalVersionSO(): void {
    this.mostrarModalVersionSO = false;
    this.nuevaVersionSODescripcion = '';
    this.versionesFiltradas = [];
  }


  // Filtrar modelo existentes en el tipo seleccionado
  filtrarVersionesSo(): void {
    const texto = this.nuevaVersionSODescripcion?.toLowerCase() || '';

    if (texto.length > 0) {
      this.versionesFiltradas = this.versionesSO
        .filter(version => version.descripcion.toLowerCase().includes(texto))
        .slice(0, 10);
    } else {
      this.versionesFiltradas = [];
    }
  }


  // Seleccionar una version SO existente
  seleccionarVersionSOExistente(event: any): void {
    const versionSeleccionada = this.versionesSO.find(
      v => v.descripcion === event.option.value
    );

    if (versionSeleccionada) {
      this.notificacionSnackbarService.info('Version SO existente',
        `La version "${versionSeleccionada.descripcion}" ya existe. Se ha seleccionado automaticamente.`);
      this.versionSOSeleccionada = versionSeleccionada;  // ← CORREGIDO: versionSeleccionada
      this.cerrarModalVersionSO();
    }
  }


  // Crear VersionSO
  crearVersionSO(): void {

    if (!this.puedeRegistrarAdmin) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes crear versiones de SO');
      return;
    }

    if (!this.nuevaVersionSODescripcion.trim()) {
      this.notificacionSnackbarService.warning('Campo requerido', 'Ingrese el nombre de la version');
      return;
    }

    if (!this.soSeleccionado) {
      this.notificacionSnackbarService.warning('SO requerido', 'Primero debe seleccionar un Sistema Operativo');
      return;
    }

    // Verificar si ya existe en la lista actual de versiones
    const versionExistente = this.versionesSO.find(
      v => v.descripcion.toLowerCase() === this.nuevaVersionSODescripcion.toLowerCase()
    );

    if (versionExistente) {
      this.notificacionSnackbarService.info('Version existente',
        `La version "${versionExistente.descripcion}" ya existe para ${this.soSeleccionado?.descripcion}.`);
      this.versionSOSeleccionada = versionExistente;
      this.cerrarModalVersionSO();
      return;
    }

    // Crear nueva version en el backend
    this.registroCatalogoService.crearVersionSO(
      this.nuevaVersionSODescripcion.toUpperCase(),
      this.soSeleccionado.codigo
    ).subscribe({
      next: (nuevaVersion: VersionSOLlamarDatos) => {
        // Agregar a la lista de versiones
        this.versionesSO.push(nuevaVersion);
        this.versionesSO.sort((a, b) => a.descripcion.localeCompare(b.descripcion));
        // Seleccionar la nueva version
        this.versionSOSeleccionada = nuevaVersion;
        this.notificacionSnackbarService.success('Version creada',
          `Version "${nuevaVersion.descripcion}" creada exitosamente`);
        this.cerrarModalVersionSO();
      },
      error: (err) => {
        const mensaje = err.error?.message || 'Error al crear la version';
        this.notificacionSnackbarService.error('Error', mensaje);
      }
    });
  }



  // ================== MEMORIA RAM  - ALMACENAMIENTO  ==========================
  tamanoRamReal: number | null = null;
  tamanoAlmacenamientoReal: number | null = null;


  // Método genérico para permitir solo numeros
  soloNumeros(event: KeyboardEvent): void {
    const tecla = event.key;
    const teclasPermitidas = [
      'Backspace', 'Delete', 'Tab', 'Enter', 'Escape',
      'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'
    ];

    if (teclasPermitidas.includes(tecla)) {
      return;
    }

    if (!/^[0-9]$/.test(tecla)) {
      event.preventDefault();
    }
  }

  // Formatear RAM
  formatearRam(): void {
    const numeros = this.ram.replace(/[^0-9]/g, '');

    if (numeros && numeros !== '') {
      this.tamanoRamReal = parseInt(numeros);
      this.ram = `${numeros} GB`;
    } else {
      this.tamanoRamReal = null;
      this.ram = '';
    }
  }

  // Formatear ALMACENAMIENTO
  formatearAlmacenamiento(): void {
    const numeros = this.almacenamiento.replace(/[^0-9]/g, '');

    if (numeros && numeros !== '') {
      this.tamanoAlmacenamientoReal = parseInt(numeros);
      this.almacenamiento = `${numeros} GB`;
    } else {
      this.tamanoAlmacenamientoReal = null;
      this.almacenamiento = '';
    }
  }

  formatearPulgadas(): void {
    // Unificar coma → punto y quitar todo lo que no sea digito o punto
    let valor = this.pulgadas.replace(',', '.').replace(/[^0-9.]/g, '');

    // Evitar mas de un punto
    const partes = valor.split('.');
    if (partes.length > 2) {
      valor = partes[0] + '.' + partes.slice(1).join('');
    }

    // Limitar a 2 decimales (ajusta si necesitas otra precision)
    if (partes[1] && partes[1].length > 2) {
      valor = partes[0] + '.' + partes[1].slice(0, 2);
    }

    // Caso: solo se escribio el punto (estado intermedio, dejar continuar)
    if (valor === '.') {
      this.tamanoPulgadasReal = null;
      this.pulgadas = '."';
      return;
    }

    if (valor) {
      const num = parseFloat(valor);        
      if (!isNaN(num)) {
        this.tamanoPulgadasReal = num;
        this.pulgadas = `${valor}"`;
        return;
      }
    }

    this.tamanoPulgadasReal = null;
    this.pulgadas = '';
  }

  

  soloDecimales(
    event: KeyboardEvent,
    campo: 'pulgadas' | 'ram' | 'almacenamiento'
  ): void {
    const tecla = event.key;
    const teclasPermitidas = [
      'Backspace', 'Delete', 'Tab', 'Enter', 'Escape',
      'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'
    ];

    if (teclasPermitidas.includes(tecla)) return;

    // Punto o coma como separador decimal
    if (tecla === '.' || tecla === ',') {
      const valorActual = (this as any)[campo] as string;
      // Si ya hay un separador, no permitir otro
      if (valorActual.includes('.') || valorActual.includes(',')) {
        event.preventDefault();
      }
      return;
    }

    if (!/^[0-9]$/.test(tecla)) {
      event.preventDefault();
    }
  }


  formatearIMEI(campo: 'imei1' | 'imei2'): void {
    if (campo === 'imei1') {
      const soloNumeros = this.imei1.replace(/\D/g, '').slice(0, 15);
      this.imei1 = soloNumeros;
    } else {
      const soloNumeros = this.imei2.replace(/\D/g, '').slice(0, 15);
      this.imei2 = soloNumeros;
    }
  }


  // Convertir texto a mayusculas mientras escribe
  convertirMayusculas(): void {

    this.nuevaMarcaDescripcion = this.nuevaMarcaDescripcion.toUpperCase();
    this.filtrarMarcas(); // Llamar al filtro después de convertir

    this.nuevaModeloDescripcion = this.nuevaModeloDescripcion.toUpperCase();
    this.filtrarModelos(); // Llamar al filtro después de convertir

    this.nuevaVersionSODescripcion = this.nuevaVersionSODescripcion.toUpperCase();
    this.filtrarVersionesSo(); // Llamar al filtro después de convertir
  }






  // ================== REGISTRAR DISPOSITIVO ==========================

  registrarDispositivo(): void {

    if (!this.puedeRegistrarGestion) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes registrar dispositivos');
      return;
    }

    // Bloqueo si intenta inactivar un dispositivo en uso
    if (this.estado === 'INOPERATIVO' && this.dispositivoEnUso) {
      this.notificacionSnackbarService.error(
        'Accion bloqueada',
        'El dispositivo esta en uso. No debe ser inactivado.'
      );
      return;
    }

    // Si esta en modo edicion, llamar a editarDispositivo()
    if (this.modoEdicion) {
      this.editarDispositivo();
      return;
    }

    if (this.enviando) return; // Evitar envios multiples
    this.intentadoGuardar = true;

    // ========== VALIDACIONES DE CAMPOS OBLIGATORIOS ==========

    // Serial
    if (!this.serial || this.serial.trim() === '') {
      this.notificacionSnackbarService.warning('Campo requerido', 'Ingrese el serial del equipo');
      return;
    }

    // Tipo
    if (!this.tipoSeleccionado) {
      this.notificacionSnackbarService.warning('Campo requerido', 'Seleccione un tipo de equipo');
      return;
    }


    // Marca
    if (!this.marcaSeleccionada) {
      this.notificacionSnackbarService.warning('Campo requerido', 'Seleccione una marca');
      return;
    }

    // Modelo
    if (!this.modeloSeleccionado) {
      this.notificacionSnackbarService.warning('Campo requerido', 'Seleccione un modelo');
      return;
    }

    // Sistema Operativo
    if (!this.soSeleccionado) {
      this.notificacionSnackbarService.warning('Campo requerido', 'Seleccione un sistema operativo');
      return;
    }

    // Sistema Operativo version 
    if (!this.versionSOSeleccionada) {
      this.notificacionSnackbarService.warning('Campo requerido', 'Seleccione una version');
      return;
    }

    // Validar formato IMEI 1 (15 digitos)
    if (this.imei1 && this.imei1.trim() !== '' && !this.validarIMEI(this.imei1)) {
      this.notificacionSnackbarService.warning('IMEI invalido', 'El IMEI 1 debe tener 15 digitos numéricos');
      return;
    }

    // IMEI 2 (opcional pero si se ingresa debe ser valido)
    if (this.imei2 && this.imei2.trim() !== '' && !this.validarIMEI(this.imei2)) {
      this.notificacionSnackbarService.warning('IMEI invalido', 'El IMEI 2 debe tener 15 digitos numéricos');
      return;
    }

    // Validar que IMEI 1 y IMEI 2 no sean iguales
    if (this.imei1 && this.imei2 && this.imei1 === this.imei2) {
      this.notificacionSnackbarService.warning('IMEIs duplicados', 'Los IMEI 1 y IMEI 2 no pueden ser iguales');
      return;
    }

    // RAM
    if (!this.ram || this.ram.trim() === '') {
      this.notificacionSnackbarService.warning('Campo requerido', 'Ingrese el tamaño de RAM');
      return;
    }


    // Almacenamiento
    if (!this.almacenamiento || this.almacenamiento.trim() === '') {
      this.notificacionSnackbarService.warning('Campo requerido', 'Ingrese el tamaño de almacenamiento');
      return;
    }


    // Procesador
    if (!this.procesador || this.procesador.trim() === '') {
      this.notificacionSnackbarService.warning('Campo requerido', 'Ingrese el procesador del dispositivo');
      return;
    }

    // Estado del equipo
    if (!this.estado || this.estado.trim() === '') {
      this.notificacionSnackbarService.warning('Campo requerido', 'Seleccione el estado del equipo');
      return;
    }

    // si el estado es REGULAR, DEFICIENTE o INOPERATIVO, la descripcion es obligatoria
    if (this.requiereDescripcionEstado && (!this.descripcion || this.descripcion.trim() === '')) {
      this.notificacionSnackbarService.warning(
        'Descripcion requerida',
        'Debe explicar el motivo del estado seleccionado'
      );
      return;
    }

    // Tiene factura pero NO tiene fecha
    if (this.facturaCompra && this.facturaCompra.trim() !== '' && !this.fechaCompra) {
      this.notificacionSnackbarService.warning('Campos relacionados', 'Si ingresa una factura, debe ingresar la fecha de compra');
      return;
    }

    // Tiene fecha pero NO tiene factura
    if (this.fechaCompra && this.fechaCompra.trim() !== '' && !this.facturaCompra) {
      this.notificacionSnackbarService.warning('Campos relacionados', 'Si ingresa una fecha de compra, debe ingresar la factura');
      return;
    }

    // Descripcion - Si esta vacio, poner "SE ENCUENTRA EN OPTIMAS CONDICIONES" Solo buen estado
    const descripcionFinal = this.descripcion && this.descripcion.trim() !== ''
      ? this.descripcion.toUpperCase()
      : 'SE ENCUENTRA EN OPTIMAS CONDICIONES';

    // ========== ASIGNAR VALORES OPCIONALES CON "NO TIENE" ==========

    // Plaqueta - Si esta vacio, poner "NO TIENE"
    const plaquetaFinal = this.plaqueta && this.plaqueta.trim() !== '' ? this.plaqueta : 'NO TIENE';

    // Factura - Si esta vacio, poner "NO TIENE"
    const facturaFinal = this.facturaCompra && this.facturaCompra.trim() !== '' ? this.facturaCompra : 'NO TIENE';

    // pulgadas - Si esta vacio, poner "NO ESPECIFICADO"
    const pulgadasFinal = this.pulgadas && this.pulgadas.trim() !== '' ? this.pulgadas : 'NO ESPECIFICADO';

    // Fecha Compra - Si esta vacio, poner "NO TIENE"
    const fechaFinal = this.fechaCompra && this.fechaCompra.trim() !== '' ? this.fechaCompra : null;

    // IMEI 1 - Si esta vacio, poner "NO TIENE"
    const imei1Final = this.imei1 && this.imei1.trim() !== '' ? this.imei1 : 'NO TIENE';

    // IMEI 2 - Si esta vacio, poner "NO TIENE"
    const imei2Final = this.imei2 && this.imei2.trim() !== '' ? this.imei2 : 'NO TIENE';



    // ========== ARMAR OBJETO PARA ENVIAR ==========


    const dispositivoData: DispositivoMovilRegistro = {
      serial: this.serial.trim().toUpperCase(),
      plaqueta: plaquetaFinal,
      facturaCompra: facturaFinal,
      fechaCompra: fechaFinal,
      activo: this.estado !== 'INOPERATIVO',   // SOLO INOPERATIVO → false
      descripcion: descripcionFinal,
      estado: this.estado,
      pulgadas: pulgadasFinal,
      ram: this.ram,
      almacenamiento: this.almacenamiento,
      imei1: imei1Final,
      imei2: imei2Final,
      procesador: this.procesador.trim(),
      tipo: { codigo: this.tipoSeleccionado.codigo },
      marca: { codigo: this.marcaSeleccionada.codigo },
      modelo: { codigo: this.modeloSeleccionado.codigo },
      sistemaOperativo: { codigo: this.soSeleccionado?.codigo ?? 0 },
      versionSO: { codigo: this.versionSOSeleccionada?.codigo ?? 0 }
    };

    this.registroDispositivoService.registrarDispositivo(dispositivoData).subscribe({
      next: (respuesta) => {
        // console.log('Dispositivo registrado:', respuesta);
        this.notificacionSnackbarService.success(
          'Registro exitoso',
          `Dispositivo ${respuesta.serial} registrado correctamente`
        );
        this.intentadoGuardar = false;
        this.limpiarFormulario();
      },
      error: (error) => {
        console.error('Error al registrar:', error);
        let mensajeError = 'Error al registrar el dispositivo';

        if (error.error?.message) {
          mensajeError = error.error.message;
        } else if (error.message) {
          mensajeError = error.message;
        }

        this.notificacionSnackbarService.error('Error', mensajeError);
      }
    });
  }

  // ========== METODOS DE UTILERiA ==========

  // Validar formato IMEI (15 digitos)
  validarIMEI(imei: string): boolean {
    const imeiRegex = /^[0-9]{15}$/;
    return imeiRegex.test(imei);
  }


  limpiarFormulario(): void {
    this.serial = '';
    this.plaqueta = '';
    this.facturaCompra = '';
    this.fechaCompra = '';
    this.descripcion = '';
    this.pulgadas = '';
    this.tamanoPulgadasReal = null;
    this.imei1 = '';
    this.imei2 = '';
    this.procesador = '';
    this.ram = '';
    this.almacenamiento = '';
    this.estado = '';
    this.activo = true;
    this.tamanoAlmacenamientoReal = null;
    this.tipoSeleccionado = null;
    this.marcaSeleccionada = null;
    this.modeloSeleccionado = null;
    this.soSeleccionado = null;
    this.versionSOSeleccionada = null;
    this.marcas = [];
    this.modelos = [];
    this.versionesSO = [];
    this.imagenModeloSeleccionado = '';


    // Resetear modo edicion
    this.modoEdicion = false;
    this.dispositivoEnUso = false;
    this.serialOriginal = '';
    this.estadoOriginal = '';
    this.descripcionOriginal = '';


    this.intentadoGuardar = false;
    // Recargar datos iniciales (opcional)
    this.cargarDatosIniciales();

    this.resultadosBusquedaModal = [];
    if (this.timeoutBusquedaSerial) {
      clearTimeout(this.timeoutBusquedaSerial);
      this.timeoutBusquedaSerial = null;
    }
  }


  bloquearEspacios(event: KeyboardEvent): void {
    if (event.key === ' ' || event.code === 'Space') {
      event.preventDefault();
    }
  }

  onBusquedaDispositivoInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const valorOriginal = input.value || '';

    // Convertir a mayusculas
    const valorMayus = valorOriginal.toUpperCase();

    // Mantener el cursor si cambio
    if (valorOriginal !== valorMayus) {
      const pos = input.selectionStart ?? 0;
      input.value = valorMayus;
      input.setSelectionRange(pos, pos);
    }

    // Actualizar el modelo
    this.busquedaDispositivoModal = valorMayus;

    // Ejecutar busqueda
    this.buscarDispositivosEnModal();
  }


  // ========== MÉTODOS PARA BUSCADOR ==========

  compararPorCodigo(obj1: any, obj2: any): boolean {
    if (!obj1 || !obj2) return obj1 === obj2;
    return obj1.codigo === obj2.codigo;
  }

  abrirModalBuscarDispositivo(): void {

    if (!this.puedeEditarRegistro) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes editar dispositivos');
      return;
    }

    this.mostrarModalBuscarDispositivo = true;
    this.busquedaDispositivoModal = '';
    this.resultadosBusquedaModal = [];
  }

  cerrarModalBuscarDispositivo(): void {
    this.mostrarModalBuscarDispositivo = false;
    this.busquedaDispositivoModal = '';
    this.resultadosBusquedaModal = [];
  }

  buscarDispositivosEnModal(): void {
    if (!this.busquedaDispositivoModal || this.busquedaDispositivoModal.length < 2) {
      this.resultadosBusquedaModal = [];
      return;
    }

    this.buscandoModal = true;

    this.registroDispositivoService.buscarDispositivos(this.busquedaDispositivoModal).subscribe({
      next: (dispositivos) => {
        this.resultadosBusquedaModal = dispositivos;
        this.buscandoModal = false;
      },
      error: (err) => {
        console.error('Error al buscar dispositivos', err);
        this.resultadosBusquedaModal = [];
        this.buscandoModal = false;
        this.notificacionSnackbarService.error('Error', 'No se pudieron buscar los dispositivos');
      }
    });
  }


  seleccionarDispositivoDelModal(dispositivo: DispositivoMovilLlamarDatos): void {

    if (!this.puedeEditarRegistro) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes editar dispositivos');
      return;
    }

    this.modoEdicion = true;
    this.serialOriginal = dispositivo.serial;

    this.estadoOriginal = dispositivo.estado;
    this.descripcionOriginal = dispositivo.descripcion || '';


    // --- VALIDACION CON LA BASE DE DATOS ---
    this.consultarAsignacionesService.verificarSiEquipoEstaEnUso(dispositivo.serial).subscribe({
      next: (respuesta: any) => {
        this.dispositivoEnUso = respuesta?.asignado === true;
      },
      error: (err) => {
        console.error('Error al verificar si esta en uso', err);
        this.dispositivoEnUso = false;
      }
    });


    this.serial = dispositivo.serial;
    this.plaqueta = dispositivo.plaqueta || 'NO TIENE';
    this.facturaCompra = dispositivo.facturaCompra || 'NO TIENE';
    this.fechaCompra = dispositivo.fechaCompra || '';
    this.descripcion = dispositivo.descripcion || '';
    this.estado = dispositivo.estado;
    this.pulgadas = dispositivo.pulgadas || 'NO ESPECIFICADO';
    this.ram = dispositivo.ram;
    this.almacenamiento = dispositivo.almacenamiento;
    this.imei1 = dispositivo.imei1;
    this.imei2 = dispositivo.imei2 || 'NO TIENE';
    this.procesador = dispositivo.procesador;
    this.activo = dispositivo.estado !== 'INOPERATIVO';

    // Cargar selecciones
    this.tipoSeleccionado = dispositivo.tipo;
    this.marcaSeleccionada = dispositivo.marca;
    this.modeloSeleccionado = dispositivo.modelo;
    this.soSeleccionado = dispositivo.sistemaOperativo;
    this.versionSOSeleccionada = dispositivo.versionSO;

    // Cargar listas dependientes
    if (this.tipoSeleccionado) {
      this.registroCatalogoService.getMarcasPorTipo(this.tipoSeleccionado.codigo)
        .subscribe(data => this.marcas = data);
    }

    if (this.marcaSeleccionada && this.tipoSeleccionado) {
      this.registroCatalogoService.getModelosPorMarcaYTipo(
        this.marcaSeleccionada.codigo,
        this.tipoSeleccionado.codigo
      ).subscribe(data => this.modelos = data);
    }

    if (this.soSeleccionado) {
      this.registroCatalogoService.getVersionesPorSO(this.soSeleccionado.codigo)
        .subscribe(data => this.versionesSO = data);
    }

    // Cargar imagen del modelo
    if (dispositivo.modelo?.rutaImagen) {
      let urlLimpia = dispositivo.modelo.rutaImagen.split('&token=')[0];
      this.imagenModeloSeleccionado = this.sanitizer.bypassSecurityTrustResourceUrl(urlLimpia);
    } else {
      this.imagenModeloSeleccionado = '';
    }

    this.notificacionSnackbarService.success('Dispositivo cargado', `Editando: ${dispositivo.serial}`);
    this.cerrarModalBuscarDispositivo();
  }


  // ========== EDITAR DISPOSITIVO ==========
  editarDispositivo(): void {

    if (!this.puedeEditarRegistro) {
      this.notificacionSnackbarService.error('Sin permiso', 'No puedes editar dispositivos');
      return;
    }

    // Bloqueo si intenta inactivar un dispositivo en uso
    if (this.estado === 'INOPERATIVO' && this.dispositivoEnUso) {
      this.notificacionSnackbarService.error(
        'Accion bloqueada',
        'El dispositivo esta en uso. No debe ser inactivado.'
      );
      return;
    }


    if (this.enviando) return;
    this.intentadoGuardar = true;

    // Validaciones de campos obligatorios
    if (!this.serial || !this.tipoSeleccionado || !this.marcaSeleccionada ||
      !this.modeloSeleccionado || !this.soSeleccionado || !this.versionSOSeleccionada ||
      !this.imei1 || !this.ram || !this.almacenamiento || !this.procesador || !this.estado) {
      this.notificacionSnackbarService.warning('Campos incompletos', 'Todos los campos son obligatorios');
      return;
    }

    // si el estado es REGULAR, DEFICIENTE o INOPERATIVO, la descripcion es obligatoria
    if (this.requiereDescripcionEstado && (!this.descripcion || this.descripcion.trim() === '')) {
      this.notificacionSnackbarService.warning(
        'Descripcion requerida',
        'Debe explicar el motivo del estado seleccionado'
      );
      return;
    }

    this.enviando = true;

    // Convertir a mayusculas
    const plaquetaFinal = this.plaqueta?.toUpperCase() || 'NO TIENE';
    const facturaFinal = this.facturaCompra?.toUpperCase() || 'NO TIENE';
    const pulgadasFinal = this.pulgadas?.toUpperCase() || 'NO ESPECIFICADO';
    const descripcionFinal = this.descripcion && this.descripcion.trim() !== ''
      ? this.descripcion.toUpperCase()
      : 'SE ENCUENTRA EN OPTIMAS CONDICIONES';
    const imei2Final = this.imei2?.toUpperCase() || 'NO TIENE';

    // Armar objeto para enviar
    const dispositivoData: DispositivoMovilRegistro = {
      serial: this.serialOriginal, // Usar el serial original, no el campo editable
      plaqueta: plaquetaFinal,
      facturaCompra: facturaFinal,
      fechaCompra: this.fechaCompra || null,
      activo: this.estado !== 'INOPERATIVO',   // SOLO INOPERATIVO → false
      descripcion: descripcionFinal,
      estado: this.estado,
      pulgadas: pulgadasFinal,
      ram: this.ram,
      almacenamiento: this.almacenamiento,
      imei1: this.imei1,
      imei2: imei2Final,
      procesador: this.procesador?.toUpperCase() || '',
      tipo: { codigo: this.tipoSeleccionado.codigo },
      marca: { codigo: this.marcaSeleccionada.codigo },
      modelo: { codigo: this.modeloSeleccionado.codigo },
      sistemaOperativo: { codigo: this.soSeleccionado.codigo },
      versionSO: { codigo: this.versionSOSeleccionada.codigo }
    };

    this.registroDispositivoService.editarDispositivo(this.serialOriginal, dispositivoData).subscribe({
      next: (respuesta) => {
        this.notificacionSnackbarService.success('Dispositivo actualizado', `Serial: ${respuesta.serial}`);
        this.limpiarFormulario();
        this.intentadoGuardar = false;
        this.enviando = false;
      },
      error: (err) => {
        console.error('Error al actualizar', err);
        const mensaje = err.error?.message || 'Error al actualizar el dispositivo';
        this.notificacionSnackbarService.error('Error', mensaje);
        this.enviando = false;
      }
    });
  }

  limpiarFormularioEditar(): void {
    this.limpiarFormulario();
    this.notificacionSnackbarService.info('Formulario limpiado', 'Todos los campos han sido restablecidos');
  }

  imagenDispositivosFiltrados(url: string | undefined): SafeResourceUrl {
    if (!url || url === '') {
      return '';
    }
    let urlLimpia = url.split('&token=')[0];
    return this.sanitizer.bypassSecurityTrustResourceUrl(urlLimpia);
  }

  onEstadoChange(): void {
    // Sincronizar activo con el estado
    this.activo = this.estado !== 'INOPERATIVO';

    // en modo edicion, borrar o restaurar descripcion segun el estado
    if (this.modoEdicion && this.estadoOriginal) {
      if (this.estado === this.estadoOriginal) {
        // Volvio al estado original → restaurar descripcion original
        this.descripcion = this.descripcionOriginal;
      } else {
        // Cambio a otro estado → borrar descripcion
        this.descripcion = '';
      }
    }

    if (this.estado === 'INOPERATIVO' && this.dispositivoEnUso) {
      this.notificacionSnackbarService.warning(
        'Dispositivo en uso',
        'No se puede inactivar porque esta en uso.'
      );
    }

    // Aviso si el nuevo estado requiere descripcion
    if (this.requiereDescripcionEstado && (!this.descripcion || this.descripcion.trim() === '')) {
      this.notificacionSnackbarService.info(
        'Descripcion requerida',
        `El estado "${this.estado}" requiere que describa el motivo`
      );
    }
  }




  // ========== SUGERENCIAS DE SERIAL ==========

  private timeoutBusquedaSerial: any = null;

  onSerialInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const valor = input.value || '';

    this.serial = valor.toUpperCase();
    input.value = this.serial;

    if (this.timeoutBusquedaSerial) {
      clearTimeout(this.timeoutBusquedaSerial);
    }

    this.timeoutBusquedaSerial = setTimeout(() => {
      this.buscarCoincidenciasSerial();
    }, 300);
  }

  buscarCoincidenciasSerial(): void {
    const texto = this.serial?.trim() || '';

    // Si estamos en edicion, no buscar
    if (this.modoEdicion) {
      this.resultadosBusquedaModal = [];
      return;
    }

    if (texto.length < 2) {
      this.resultadosBusquedaModal = [];
      return;
    }

    this.registroDispositivoService.buscarDispositivos(texto).subscribe({
      next: (dispositivos) => {
        this.resultadosBusquedaModal = dispositivos;
      },
      error: () => {
        this.resultadosBusquedaModal = [];
      }
    });
  }

  get coincidenciasSerial(): any[] {
    if (!this.serial || this.serial.length < 2) {
      return [];
    }

    const texto = this.serial.toLowerCase().trim();

    if (this.modoEdicion) {
      return [];
    }

    return this.resultadosBusquedaModal
      .filter(disp => (disp.serial || '').toLowerCase().includes(texto))
      .slice(0, 5);
  }

  get serialExisteExacto(): boolean {
    if (!this.serial || this.modoEdicion) return false;
    const texto = this.serial.toLowerCase().trim();
    if (!texto) return false;

    return this.resultadosBusquedaModal.some(disp =>
      (disp.serial || '').toLowerCase() === texto
    );
  }

  esCoincidenciaExactaSerial(item: any): boolean {
    if (!this.serial || this.modoEdicion) return false;
    const texto = this.serial.toLowerCase().trim();
    return (item.serial || '').toLowerCase() === texto;
  }


  get requiereDescripcionEstado(): boolean {
    return this.estado === 'ESTADO REGULAR'
      || this.estado === 'ESTADO DEFICIENTE'
      || this.estado === 'INOPERATIVO';
  }
}