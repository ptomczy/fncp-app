import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Spending, SpendingCreate, SpendingUpdate, ApiResponse } from '../models/spending.model';
import { AuthService } from './auth.service';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SpendingsService {
  private apiUrl = `${environment.apiUrl}/spendings`;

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

  createSpending(data: SpendingCreate): Observable<ApiResponse<Spending>> {
    return this.http.post<ApiResponse<Spending>>(
      this.apiUrl,
      data,
      { headers: this.getHeaders() }
    );
  }

  getAllSpendings(): Observable<ApiResponse<Spending[]>> {
    return this.http.get<ApiResponse<Spending[]>>(
      this.apiUrl,
      { headers: this.getHeaders() }
    );
  }

  getSpendingsByDate(date: string): Observable<ApiResponse<Spending[]>> {
    const params = new HttpParams().set('date', date);
    return this.http.get<ApiResponse<Spending[]>>(
      this.apiUrl,
      { headers: this.getHeaders(), params }
    );
  }

  getSpendingById(id: number): Observable<ApiResponse<Spending>> {
    return this.http.get<ApiResponse<Spending>>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }

  updateSpending(id: number, data: SpendingUpdate): Observable<ApiResponse<Spending>> {
    return this.http.put<ApiResponse<Spending>>(
      `${this.apiUrl}/${id}`,
      data,
      { headers: this.getHeaders() }
    );
  }

  deleteSpending(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(
      `${this.apiUrl}/${id}`,
      { headers: this.getHeaders() }
    );
  }

  exportToCSV(startDate: string, endDate: string): Observable<Blob> {
    const params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);

    return this.http.get(
      `${this.apiUrl}/export`,
      {
        headers: this.getHeaders(),
        params,
        responseType: 'blob'
      }
    );
  }

  exportCurrentMonth(): Observable<Blob> {
    const params = new HttpParams().set('currentMonth', 'true');

    return this.http.get(
      `${this.apiUrl}/export`,
      {
        headers: this.getHeaders(),
        params,
        responseType: 'blob'
      }
    );
  }
}
