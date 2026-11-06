import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

import { RegistroCatalogoService } from '../../../arquitectura/servicio/registro/RegistroCatalogo.service';
import { RegistroDispositivoService } from '../../../arquitectura/servicio/registro/registroDispositivo.service';
import { NotificacionSnackbarService } from '../../../arquitectura/servicio/notificacion/notificacion-snackbar.service';
import { PermisoModuloService } from '../../../arquitectura/servicio/autenticacion/permiso-modulo.service';

import { DispositivoMovilLlamarDatos } from '../../../arquitectura/interface/LlamarDatos/DispositivoMovil.interface';
import { DispositivoMovilRegistro } from '../../../arquitectura/interface/Registro/DispositivoMovilRegistro.interface';

@Component({
  selector: 'app-opc-dispositivo-visualizar',
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatDialogModule
  ],
  templateUrl: './opc-dispositivo-visualizar.component.html',
  styleUrl: './opc-dispositivo-visualizar.component.css'
})
export class OpcDispositivoVisualizarComponent implements OnInit {

  private readonly CATALOGO_DISPOSITIVO_MOVIL_ID = 2;

  dispositivo: DispositivoMovilLlamarDatos;
  dispositivoEdit: any = {};
  imagenModelo: SafeResourceUrl | null = null;

  modoEdicion = false;
  enviando = false;
  puedeEditar = false;
  intentadoGuardar = false;

  // Catalogos
  tipos: any[] = [];
  marcas: any[] = [];
  modelos: any[] = [];
  sistemasOperativos: any[] = [];
  versionesSO: any[] = [];

  constructor(
    public dialogRef: MatDialogRef<OpcDispositivoVisualizarComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {
      dispositivo: DispositivoMovilLlamarDatos,
      recargarTabla: Function
    },
    private sanitizer: DomSanitizer,
    private registroCatalogoService: RegistroCatalogoService,
    private registroDispositivoService: RegistroDispositivoService,
    private notificacionSnackbarService: NotificacionSnackbarService,
    private permisoModuloService: PermisoModuloService
  ) {
    this.dispositivo = this.data.dispositivo;
  }

  ngOnInit(): void {
    this.puedeEditar = this.permisoModuloService.puede('registro', 'editar');

    if (this.dispositivo.modelo?.rutaImagen) {
      const urlLimpia = this.dispositivo.modelo.rutaImagen.split('&token=')[0];
      this.imagenModelo = this.sanitizer.bypassSecurityTrustResourceUrl(urlLimpia);
    }

    this.dispositivoEdit = JSON.parse(JSON.stringify(this.dispositivo));
  }

  // ========== MODO EDICIÓN ==========
  activarEdicion(): void {
    this.modoEdicion = true;
    this.intentadoGuardar = false;
    this.cargarCatalogosIniciales();
  }

  cargarCatalogosIniciales(): void {
    const catalogoId = this.CATALOGO_DISPOSITIVO_MOVIL_ID;

    this.registroCatalogoService.getTiposPorCatalogo(catalogoId)
      .subscribe(data => this.tipos = data);
    this.registroCatalogoService.getSistemasOperativosPorCatalogo(catalogoId)
      .subscribe(data => this.sistemasOperativos = data);

    if (this.dispositivo.tipo) {
      this.registroCatalogoService.getMarcasPorTipo(this.dispositivo.tipo.codigo)
        .subscribe(data => this.marcas = data);
    }
    if (this.dispositivo.marca && this.dispositivo.tipo) {
      this.registroCatalogoService.getModelosPorMarcaYTipo(
        this.dispositivo.marca.codigo, this.dispositivo.tipo.codigo
      ).subscribe(data => this.modelos = data);
    }
    if (this.dispositivo.sistemaOperativo) {
      this.registroCatalogoService.getVersionesPorSO(this.dispositivo.sistemaOperativo.codigo)
        .subscribe(data => this.versionesSO = data);
    }
  }

  onTipoChangeEdicion(): void {
    this.marcas = []; this.modelos = [];
    this.dispositivoEdit.marca = null; this.dispositivoEdit.modelo = null;
    if (this.dispositivoEdit.tipo) {
      this.registroCatalogoService.getMarcasPorTipo(this.dispositivoEdit.tipo.codigo)
        .subscribe(data => this.marcas = data);
    }
  }

  onMarcaChangeEdicion(): void {
    this.modelos = []; this.dispositivoEdit.modelo = null;
    if (this.dispositivoEdit.marca && this.dispositivoEdit.tipo) {
      this.registroCatalogoService.getModelosPorMarcaYTipo(
        this.dispositivoEdit.marca.codigo, this.dispositivoEdit.tipo.codigo
      ).subscribe(data => this.modelos = data);
    }
  }

  onSOChangeEdicion(): void {
    this.versionesSO = []; this.dispositivoEdit.versionSO = null;
    if (this.dispositivoEdit.sistemaOperativo) {
      this.registroCatalogoService.getVersionesPorSO(this.dispositivoEdit.sistemaOperativo.codigo)
        .subscribe(data => this.versionesSO = data);
    }
  }

  compararPorCodigo(obj1: any, obj2: any): boolean {
    if (!obj1 || !obj2) return obj1 === obj2;
    return obj1.codigo === obj2.codigo;
  }

  // ========== FORMATEO RAM / ALMACENAMIENTO ==========
  soloNumerosEdicion(event: KeyboardEvent): void {
    const teclasPermitidas = [
      'Backspace', 'Delete', 'Tab', 'Enter', 'Escape',
      'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'
    ];
    if (teclasPermitidas.includes(event.key)) return;
    if (!/^[0-9]$/.test(event.key)) event.preventDefault();
  }

  formatearRamEdicion(): void {
    const num = (this.dispositivoEdit.ram || '').replace(/[^0-9]/g, '');
    this.dispositivoEdit.ram = num ? `${num} GB` : '';
  }

  formatearAlmacenamientoEdicion(): void {
    const num = (this.dispositivoEdit.almacenamiento || '').replace(/[^0-9]/g, '');
    this.dispositivoEdit.almacenamiento = num ? `${num} GB` : '';
  }

  // ========== GUARDAR ==========
  guardarCambios(): void {
    if (this.enviando) return;

    this.intentadoGuardar = true;   // ← NUEVO

    // si el estado requiere descripcion y esta vacia, no guardar
    if (this.requiereDescripcionEstado && (!this.dispositivoEdit.descripcion || this.dispositivoEdit.descripcion.trim() === '')) {
      this.notificacionSnackbarService.warning(
        'Descripcion requerida',
        'Debe explicar el motivo del estado seleccionado'
      );
      return;
    }

    this.enviando = true;

    const d = this.dispositivoEdit;

    const dispositivoData: DispositivoMovilRegistro = {
      serial: this.dispositivo.serial,        // serial no editable
      plaqueta: (d.plaqueta || 'NO TIENE').toUpperCase(),
      facturaCompra: (d.facturaCompra || 'NO TIENE').toUpperCase(),
      fechaCompra: d.fechaCompra || null,
      activo: d.activo ?? true,
      descripcion: (d.descripcion && d.descripcion.trim() !== '')
        ? d.descripcion.toUpperCase()
        : 'SE ENCUENTRA EN OPTIMAS CONDICIONES',
      estado: d.estado,
      pulgadas: (d.pulgadas || 'NO ESPECIFICADO').toUpperCase(),
      ram: d.ram,
      almacenamiento: d.almacenamiento,
      imei1: (d.imei1 || 'NO TIENE').toUpperCase(),
      imei2: (d.imei2 || 'NO TIENE').toUpperCase(),
      procesador: (d.procesador || '').toUpperCase(),
      tipo: { codigo: d.tipo?.codigo },
      marca: { codigo: d.marca?.codigo },
      modelo: { codigo: d.modelo?.codigo },
      sistemaOperativo: { codigo: d.sistemaOperativo?.codigo ?? 0 },
      versionSO: { codigo: d.versionSO?.codigo ?? 0 }
    };

    this.registroDispositivoService.editarDispositivo(this.dispositivo.serial, dispositivoData)
      .subscribe({
        next: (respuesta) => {
          this.notificacionSnackbarService.success(
            'Dispositivo actualizado', `Serial: ${respuesta.serial}`
          );
          this.enviando = false;
          this.intentadoGuardar = false;   // ← NUEVO

          // Usar la RESPUESTA del backend para reflejar el fallback real
          this.dispositivo = { ...this.dispositivo, ...respuesta };
          this.dispositivoEdit = JSON.parse(JSON.stringify(this.dispositivo));

          this.modoEdicion = false;

          // Recargar imagen del modelo si aplica
          if (this.dispositivo.modelo?.rutaImagen) {
            const urlLimpia = this.dispositivo.modelo.rutaImagen.split('&token=')[0];
            this.imagenModelo = this.sanitizer.bypassSecurityTrustResourceUrl(urlLimpia);
          }

          if (this.data.recargarTabla) this.data.recargarTabla();
        },
      });
  }

  cerrar(): void {
    if (this.data && this.data.recargarTabla) this.data.recargarTabla();
    this.dialogRef.close();
  }

  getEstadoColor(estado: string): string {
    const colores: any = {
      'BUEN ESTADO': '#2e7d32',
      'ESTADO REGULAR': '#1976d2',
      'ESTADO DEFICIENTE': '#ed6c02',
      'INOPERATIVO': '#d32f2f'
    };
    return colores[estado] || '#333';
  }

  onEstadoChange(): void {
    // 1. Manejar activo/inactivo (logica existente)
    if (this.dispositivoEdit.estado === 'INOPERATIVO') {
      if (!this.dispositivo.asignado) {
        this.dispositivoEdit.activo = false;
      } else {
        this.notificacionSnackbarService.warning(
          'Dispositivo en uso',
          'No se puede inactivar porque esta en uso.'
        );
      }
    } else {
      this.dispositivoEdit.activo = true;
    }

    // 2. borrar o restaurar descripcion segun el estado
    if (this.dispositivoEdit.estado === this.dispositivo.estado) {
      this.dispositivoEdit.descripcion = this.dispositivo.descripcion || '';
    } else {
      this.dispositivoEdit.descripcion = '';
    }

    // 3. Aviso si el nuevo estado requiere descripcion
    if (this.requiereDescripcionEstado && (!this.dispositivoEdit.descripcion || this.dispositivoEdit.descripcion.trim() === '')) {
      this.notificacionSnackbarService.info(
        'Descripcion requerida',
        `El estado "${this.dispositivoEdit.estado}" requiere que describa el motivo`
      );
    }
  }


  get requiereDescripcionEstado(): boolean {
    return this.dispositivoEdit.estado === 'ESTADO REGULAR'
      || this.dispositivoEdit.estado === 'ESTADO DEFICIENTE'
      || this.dispositivoEdit.estado === 'INOPERATIVO';
  }


}
