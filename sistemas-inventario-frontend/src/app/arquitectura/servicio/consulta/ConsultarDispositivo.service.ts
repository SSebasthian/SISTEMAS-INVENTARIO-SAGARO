import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DispositivoMovilLlamarDatos } from '../../interface/LlamarDatos/DispositivoMovil.interface';

@Injectable({
  providedIn: 'root'
})
export class ConsultarDispositivoService {

  private apiUrlConsultarDispositivo = 'http://192.168.100.4:8080/dispositivos-moviles';
  private apiUrlDetalleMovil = 'http://192.168.100.4:8080/dispositivos-moviles-detalle';
  private apiUrlSoftwareMovil = 'http://192.168.100.4:8080/dispositivos-moviles-software';

  constructor(private http: HttpClient) { }

  /** Listar todos los dispositivos moviles */
  listarDispositivos(): Observable<DispositivoMovilLlamarDatos[]> {
    return this.http.get<DispositivoMovilLlamarDatos[]>(`${this.apiUrlConsultarDispositivo}/listar`);
  }

  /** Obtener dispositivo por serial */
  obtenerDispositivo(serial: string): Observable<DispositivoMovilLlamarDatos> {
    return this.http.get<DispositivoMovilLlamarDatos>(`${this.apiUrlConsultarDispositivo}/${serial}`);
  }

  /** Buscar dispositivos por termino (serial, marca, modelo, IMEI, factura) */
  buscarDispositivos(termino: string): Observable<DispositivoMovilLlamarDatos[]> {
    return this.http.get<DispositivoMovilLlamarDatos[]>(`${this.apiUrlConsultarDispositivo}/buscar?termino=${termino}`);
  }

  // METODO - lista dispositivos CON asignacion
  listarDispositivosConAsignacion(): Observable<DispositivoMovilLlamarDatos[]> {
    return this.http.get<DispositivoMovilLlamarDatos[]>(`${this.apiUrlConsultarDispositivo}/listar-con-asignacion`);
  }

  
  /** Obtener detalle movil (accesorios) por serial del dispositivo */
  obtenerDetalleMovil(serial: string): Observable<any> {
    return this.http.get<any>(`${this.apiUrlDetalleMovil}/por-serial/${serial}`);
  }

  /** Obtener detalle movil (accesorios) por consecutivo de asignacion */
  obtenerDetalleMovilPorAsignacion(consecutivo: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrlDetalleMovil}/por-asignacion/${consecutivo}`);
  }

  obtenerSoftwareMovil(serial: string): Observable<any[]> {
  return this.http.get<any[]>(
    `${this.apiUrlSoftwareMovil}/${serial}/software`
  );
}
}