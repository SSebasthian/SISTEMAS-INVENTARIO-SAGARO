import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

import { PermisoModuloService } from '../../../arquitectura/servicio/autenticacion/permiso-modulo.service';
import { NotificacionSnackbarService } from '../../../arquitectura/servicio/notificacion/notificacion-snackbar.service';
import { RegistroCatalogoService } from '../../../arquitectura/servicio/registro/RegistroCatalogo.service';
import { ImpresoraService } from '../../../arquitectura/servicio/registro/RegistroImpresora.service';



@Component({
  selector: 'app-opc-impresora-visualizar',
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule,
    MatDialogModule
  ],
  templateUrl: './opc-impresora-visualizar.component.html',
  styleUrl: './opc-impresora-visualizar.component.css'
})
export class OpcImpresoraVisualizarComponent implements OnInit {

  private readonly CATALOGO_IMPRESORA_ID = 2;

  impresora: any;
  impresoraEdit: any = {};
  imagenModelo: SafeResourceUrl | null = null;

  modoEdicion = false;
  enviando = false;
  puedeEditar = false;
  intentadoGuardar = false;

  tipos: any[] = [];
  marcas: any[] = [];
  modelos: any[] = [];

  constructor(
    public dialogRef: MatDialogRef<OpcImpresoraVisualizarComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { impresora: any, recargarTabla: Function },
    private sanitizer: DomSanitizer,
    private permisoModuloService: PermisoModuloService,
    private notificacionSnackbarService: NotificacionSnackbarService,
    private registroCatalogoService: RegistroCatalogoService,
    private impresoraService: ImpresoraService        // ← NUEVO
  ) {
    this.impresora = this.data.impresora;
  }

  ngOnInit(): void {
    this.puedeEditar = this.permisoModuloService.puede('registro', 'editar');

    if (this.impresora.modelo?.rutaImagen) {
      const urlLimpia = this.impresora.modelo.rutaImagen.split('&token=')[0];
      this.imagenModelo = this.sanitizer.bypassSecurityTrustResourceUrl(urlLimpia);
    }

    this.impresoraEdit = JSON.parse(JSON.stringify(this.impresora));
  }

  activarEdicion(): void {
    this.modoEdicion = true;
    this.intentadoGuardar = false;
  }

  compararPorCodigo(obj1: any, obj2: any): boolean {
    if (!obj1 || !obj2) return obj1 === obj2;
    return obj1.codigo === obj2.codigo;
  }

  guardarCambios(): void {
    if (this.enviando) return;

    this.intentadoGuardar = true;

    // si el estado requiere descripcion y esta vacia, no guardar
    if (this.requiereDescripcionEstado && (!this.impresoraEdit.descripcion || this.impresoraEdit.descripcion.trim() === '')) {
      this.notificacionSnackbarService.warning(
        'Descripcion requerida',
        'Debe explicar el motivo del estado seleccionado'
      );
      return;
    }

    this.enviando = true;

    const impresoraData: any = {
      serial: this.impresora.serial,
      plaqueta: (this.impresoraEdit.plaqueta || 'NO TIENE').toUpperCase(),
      facturaCompra: (this.impresoraEdit.facturaCompra || 'NO TIENE').toUpperCase(),
      fechaCompra: this.impresoraEdit.fechaCompra || null,
      activo: this.impresoraEdit.activo ?? true,
      descripcion: (this.impresoraEdit.descripcion && this.impresoraEdit.descripcion.trim() !== '')
        ? this.impresoraEdit.descripcion.toUpperCase()
        : 'SE ENCUENTRA EN OPTIMAS CONDICIONES',
      estado: this.impresoraEdit.estado,
      propiedad: this.impresoraEdit.propiedad,
      tipoRecarga: this.impresoraEdit.tipoRecarga,
      tipo: { codigo: this.impresoraEdit.tipo?.codigo },
      marca: { codigo: this.impresoraEdit.marca?.codigo },
      modelo: { codigo: this.impresoraEdit.modelo?.codigo }
    };

    this.impresoraService.editarImpresora(this.impresora.serial, impresoraData)
      .subscribe({
        next: (respuesta: any) => {
          this.notificacionSnackbarService.success(
            'Impresora actualizada',
            `Serial: ${respuesta.serial}`
          );
          this.enviando = false;
          this.intentadoGuardar = false;

          // Asi se refleja el fallback "SE ENCUENTRA EN OPTIMAS CONDICIONES"
          this.impresora = { ...this.impresora, ...respuesta };

          // Sincronizar impresoraEdit con los datos reales del backend
          this.impresoraEdit = JSON.parse(JSON.stringify(this.impresora));

          this.modoEdicion = false;

          if (this.data?.recargarTabla) this.data.recargarTabla();
        },
      });
  }

  cerrar(): void {
    if (this.data?.recargarTabla) this.data.recargarTabla();
    this.dialogRef.close();   // cierra sin 'guardado'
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
    if (this.impresoraEdit.estado === 'INOPERATIVO') {
      if (!this.impresora.asignado) {
        this.impresoraEdit.activo = false;
      } else {
        this.notificacionSnackbarService.warning(
          'Impresora en uso',
          'No se puede inactivar porque esta en uso.'
        );
      }
    } else {
      this.impresoraEdit.activo = true;
    }

    // 2. borrar o restaurar descripcion segun el estado
    if (this.impresoraEdit.estado === this.impresora.estado) {
      // Volvio al estado original → restaurar descripcion original (la que esta en BD)
      this.impresoraEdit.descripcion = this.impresora.descripcion || '';
    } else {
      // Cambio a otro estado → borrar descripcion
      this.impresoraEdit.descripcion = '';
    }

    // 3. Aviso si el nuevo estado requiere descripcion
    if (this.requiereDescripcionEstado && (!this.impresoraEdit.descripcion || this.impresoraEdit.descripcion.trim() === '')) {
      this.notificacionSnackbarService.info(
        'Descripcion requerida',
        `El estado "${this.impresoraEdit.estado}" requiere que describa el motivo`
      );
    }
  }


  get requiereDescripcionEstado(): boolean {
    return this.impresoraEdit.estado === 'ESTADO REGULAR'
      || this.impresoraEdit.estado === 'ESTADO DEFICIENTE'
      || this.impresoraEdit.estado === 'INOPERATIVO';
  }
}