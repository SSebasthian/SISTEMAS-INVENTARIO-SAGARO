import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RegistroPlataformaService {


  private apiUrl = 'http://192.168.100.4:8080/plataformas';
  

  constructor(private http: HttpClient) { }

  crearPlataforma(descripcion: string, recursoTipoCodigo: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/registrar`, {
      descripcion: descripcion,
      recursoTipoCodigo: recursoTipoCodigo
    });
  }
}
