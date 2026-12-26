import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LineaTelefonicaLlamarDatos } from '../../interface/LlamarDatos/LineaTelefonicaRespuesta';

@Injectable({
  providedIn: 'root'
})



export class ConsultarLineaTelefonicaService {

  private apiUrlConsultarLineaTelefonica = 'http://192.168.100.4:8080/telefonos'

  constructor(private http: HttpClient) { }

  /** Solo NO asignadas */
  listarDisponibles(recursoTipoCodigo?: number): Observable<LineaTelefonicaLlamarDatos[]> {
    let params = new HttpParams();
    if (recursoTipoCodigo != null) {
      params = params.set('recursoTipoCodigo', recursoTipoCodigo.toString());
    }
    return this.http.get<LineaTelefonicaLlamarDatos[]>(
      `${this.apiUrlConsultarLineaTelefonica}/disponibles`,
      { params }
    );
  }


   /** TODAS las activas con flag `ocupada` */
  listarConEstado(recursoTipoCodigo?: number): Observable<LineaTelefonicaLlamarDatos[]> {
    let params = new HttpParams();
    if (recursoTipoCodigo != null) {
      params = params.set('recursoTipoCodigo', recursoTipoCodigo.toString());
    }
    return this.http.get<LineaTelefonicaLlamarDatos[]>(
      `${this.apiUrlConsultarLineaTelefonica}/con-estado`,
      { params }
    );
  }

}
