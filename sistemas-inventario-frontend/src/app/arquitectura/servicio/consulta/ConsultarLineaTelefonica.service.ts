import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LineaTelefonicaLlamarDatos } from '../../interface/LlamarDatos/LineaTelefonicaRespuesta';

@Injectable({
  providedIn: 'root'
})



export class ConsultarLineaTelefonicaService {

  private apiUrlConsultarLineaTelefonica = 'http://192.168.100.4:8080/lineas-telefonicas'

  constructor(private http: HttpClient) { }

  listarDisponibles(): Observable<LineaTelefonicaLlamarDatos[]> {
    return this.http.get<LineaTelefonicaLlamarDatos[]>(`${this.apiUrlConsultarLineaTelefonica}/disponibles`);
  }

}
