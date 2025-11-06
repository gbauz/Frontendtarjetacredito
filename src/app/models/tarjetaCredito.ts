import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Injectable } from '@angular/core';

export class TarjetaCredito {
  id?: number;
  titular!: string;
  numeroTarjeta!: string;
  fechaExpiracion!: string;
  cvv!: string;
}
@Injectable({ providedIn: 'root' })
export class TarjetaService {
  private apiUrl = 'https://localhost:7232/api/TarjetaCredito/'; // ajusta al puerto de tu backend

  constructor(private http: HttpClient) {}

  getTarjetas(): Observable<TarjetaCredito[]> {
    return this.http.get<TarjetaCredito[]>(this.apiUrl);
  }

  crearTarjeta(data: TarjetaCredito): Observable<TarjetaCredito> {
    return this.http.post<TarjetaCredito>(this.apiUrl, data);
  }

  eliminarTarjeta(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}