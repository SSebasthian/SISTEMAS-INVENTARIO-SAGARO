import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { HttpParams } from '@angular/common/http';


@Injectable({
  providedIn: 'root'
})
export class RegistrarAsignacionesService {

  private apiUrlConsultarAsignaciones = 'http://192.168.100.4:8080';

  constructor(private http: HttpClient) { }

  // ========== METODO: ASIGNAR ==========
  asignar(data: any): Observable<any> {
    return this.http.post(`${this.apiUrlConsultarAsignaciones}/asignaciones`, data);
  }

  // ========== METODO: DEVOLVER ==========
  devolver(asignacionId: number, data: { observaciones?: string; fechaDevolucion?: string }): Observable<any> {
    return this.http.put(`${this.apiUrlConsultarAsignaciones}/asignaciones/${asignacionId}/devolver`, data);
  }



  //REGISTRO RECURSO

  asignarRecurso(payload: any): Observable<any> {
    return this.http.post(`${this.apiUrlConsultarAsignaciones}/asignaciones/recursos`, payload);
  }


  // Listar recursos activos de un empleado
  listarRecursosPorEmpleado(cedula: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrlConsultarAsignaciones}/asignaciones/recursos/empleado/${cedula}`);
  }

  // Devolver recurso
  devolverRecurso(id: number, payload: { fechaDevolucion?: string, observaciones?: string }): Observable<any> {
    return this.http.put(`${this.apiUrlConsultarAsignaciones}/asignaciones/recursos/${id}/devolver`, payload);
  }


  actualizarConfiguradoRecurso(
    numero: number,
    payload: { configuradoMovil?: boolean; configuradoEquipo?: boolean }
  ): Observable<any> {
    const url = `${this.apiUrlConsultarAsignaciones}/asignaciones/recursos/${numero}/configurado`;
    return this.http.patch<any>(url, payload);
  }



  // ========== IPS ==========


  obtenerTodasLasIps(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrlConsultarAsignaciones}/ips`);
  }


  obtenerIpsDisponibles(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrlConsultarAsignaciones}/ips/disponibles`);
  }

  ocuparIp(ip: number, catalogoCodigo: number, tipoCodigo: number): Observable<any> {
    return this.http.post(`${this.apiUrlConsultarAsignaciones}/ips/ocupar`, {
      ip,
      catalogoCodigo,
      tipoCodigo
    });
  }

  liberarIp(ip: number): Observable<any> {
    return this.http.post(`${this.apiUrlConsultarAsignaciones}/ips/liberar`, { ip });
  }

  inicializarIps(): Observable<any> {
    return this.http.post(`${this.apiUrlConsultarAsignaciones}/ips/inicializar`, {});
  }





  // EDITAR ASIGNACION ACTIVA


  actualizarDetalleEquipo(serial: string, payload: any): Observable<any> {
    return this.http.put(`${this.apiUrlConsultarAsignaciones}/asignaciones/activos/detalle/${serial}`, payload);
  }


  asignarSoftwareAEquipo(serial: string, softwareCodigo: number, asignacionConsecutivo: number, politicaCodigo: number | null): Observable<any> {
    let params = new HttpParams()
      .set('serial', serial)
      .set('softwareCodigo', softwareCodigo.toString())
      .set('asignacionConsecutivo', asignacionConsecutivo.toString());

    if (politicaCodigo) {
      params = params.set('politicaCodigo', politicaCodigo.toString());
    }

    return this.http.post(`${this.apiUrlConsultarAsignaciones}/equipos-software/asignar`, null, { params });
  }



  // Listar backups asignados a un serial
  obtenerBackupsPorSerial(serial: string): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.apiUrlConsultarAsignaciones}/equipos-backup-informacion/serial/${serial}`
    );
  }

  // Desactivar un backup asignado
  desactivarBackupAsignado(numero: number): Observable<any> {
    return this.http.patch(
      `${this.apiUrlConsultarAsignaciones}/equipos-backup-informacion/${numero}/desactivar`,
      {}
    );
  }

  // Asignar un backup a un equipo
  asignarBackupAEquipo(
    serial: string,
    backupInformacionCodigo: number,
    asignacionConsecutivo: number,
    correoCodigo?: number | null
  ): Observable<any> {
    let params = new HttpParams()
      .set('serial', serial)
      .set('backupInformacionCodigo', backupInformacionCodigo.toString())
      .set('asignacionConsecutivo', asignacionConsecutivo.toString());

    if (correoCodigo !== undefined && correoCodigo !== null) {
      params = params.set('correoCodigo', correoCodigo.toString());
    }

    return this.http.post(`${this.apiUrlConsultarAsignaciones}/equipos-backup-informacion`, null, { params });
  }



  listarBackupsActivosEquipo(serial: string): Observable<any[]> {
    return this.http.get<any[]>(
      `${this.apiUrlConsultarAsignaciones}/equipos-backup-informacion/serial/${serial}`
    );
  }

  asignarCorreo(
  cedula: string,
  correoCodigo: number,      // PK del correo (recursoId)
  recursoTipoId: number,     // subtipo (recursoTipo.codigo)
  configuradoMovil: boolean = true,
  observaciones: string = ''
): Observable<any> {
  return this.asignarRecurso({
    empleadoCedula: cedula,
    tipo: 'CORREO',
    recursoTipoId: Number(recursoTipoId),
    recursoId: Number(correoCodigo),
    fechaAsignacion: new Date().toISOString().split('T')[0],
    observaciones,
    configuradoMovil,
    configuradoEquipo: false
  });
}

  asignarSoftwareMovil(
    serial: string,
    softwareCodigo: number,
    asignacionConsecutivo: number
  ): Observable<any> {
    return this.http.post(
      `${this.apiUrlConsultarAsignaciones}/dispositivos-moviles-software/asignar`,
      { serial, softwareCodigo, asignacionConsecutivo }
    );
  }

  desasignarSoftwareMovil(serial: string, softwareCodigo: number): Observable<any> {
    return this.http.request(
      'DELETE',
      `${this.apiUrlConsultarAsignaciones}/dispositivos-moviles-software/desasignar`,
      { body: { serial, softwareCodigo } }
    );
  }



}
