import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PredefinedHeading, PredefinedHeadingCreate } from '../models/heading.model';
import { ApiResponse } from '../models/spending.model';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class HeadingsService {
  private apiUrl = `${environment.apiUrl}/headings`;

  constructor(
    private http: HttpClient,
    private authService: AuthService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.authService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    });
  }

  getAllHeadings(): Observable<ApiResponse<PredefinedHeading[]>> {
    return this.http.get<ApiResponse<PredefinedHeading[]>>(
      this.apiUrl,
      { headers: this.getHeaders() }
    );
  }

  createHeading(data: PredefinedHeadingCreate): Observable<ApiResponse<PredefinedHeading>> {
    return this.http.post<ApiResponse<PredefinedHeading>>(
      this.apiUrl,
      data,
      { headers: this.getHeaders() }
    );
  }

  deleteHeading(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }

  updateHeadingOrder(id: number, display_order: number): Observable<ApiResponse<PredefinedHeading>> {
    return this.http.put<ApiResponse<PredefinedHeading>>(
      `${this.apiUrl}/${id}/order`,
      { display_order },
      { headers: this.getHeaders() }
    );
  }
}
