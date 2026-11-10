import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RolPermisosService {


  private apiUrlRoles = 'http://192.168.100.4:8080/roles';

  constructor(private http: HttpClient) { }


  // ---------------------------------------------------------
  // MÉTODO PARA ROLES ADMINISTRADOR
  // ---------------------------------------------------------


  // -------------------
  // OBTENER ROLES------
  // -------------------
  obtenerRoles() {
    return this.http.get<any[]>(`${this.apiUrlRoles}/admin`);
  }


  // ----------------------
  // ACTUALIZAR ROLES------
  // ----------------------
  actualizarRol(rolId: number, datos: any) {
    return this.http.put<any>(`${this.apiUrlRoles}/admin/${rolId}`, datos);
  }

  verificarRolExiste(nombre: string): Observable<{ existe: boolean }> {
    return this.http.get<{ existe: boolean }>(`${this.apiUrlRoles}/admin/existe?nombre=${nombre}`);
  }

  // ----------------------
  // CREAR ROL-------------
  // ----------------------
  crearRol(rol: any) {
    return this.http.post(`${this.apiUrlRoles}/admin/registrar`, rol);
  }


  // --------------------
  // INACTIVAR Y ACTIVAR ROLES------
  // --------------------
  inactivarRol(id: number): Observable<string> {
    return this.http.put(`${this.apiUrlRoles}/admin/${id}/inactivar`, {}, { responseType: 'text' });
  }

  activarRol(id: number): Observable<string> {
    return this.http.put(`${this.apiUrlRoles}/admin/${id}/activar`, {}, { responseType: 'text' });
  }



}
