import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { QuantityInputDTO, QuantityMeasurementDTO } from '../models/quantity.model';

@Injectable({
  providedIn: 'root'
})
export class QuantityService {
  private readonly API_URL = 'http://localhost:8080/api/qm';
  
  history = signal<QuantityMeasurementDTO[]>([]);
  
  constructor(private http: HttpClient) {}
  
  convert(input: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    return this.http.post<QuantityMeasurementDTO>(`${this.API_URL}/convert`, input);
  }
  
  compare(input: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    return this.http.post<QuantityMeasurementDTO>(`${this.API_URL}/compare`, input);
  }
  
  add(input: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    return this.http.post<QuantityMeasurementDTO>(`${this.API_URL}/add`, input);
  }
  
  subtract(input: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    return this.http.post<QuantityMeasurementDTO>(`${this.API_URL}/subtract`, input);
  }
  
  multiply(input: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    return this.http.post<QuantityMeasurementDTO>(`${this.API_URL}/multiply`, input);
  }
  
  divide(input: QuantityInputDTO): Observable<QuantityMeasurementDTO> {
    return this.http.post<QuantityMeasurementDTO>(`${this.API_URL}/divide`, input);
  }
  
  getHistory(): Observable<QuantityMeasurementDTO[]> {
    return this.http.get<QuantityMeasurementDTO[]>(`${this.API_URL}/history`);
  }
  
  getOperationHistory(operation: string): Observable<QuantityMeasurementDTO[]> {
    return this.http.get<QuantityMeasurementDTO[]>(`${this.API_URL}/history/operation/${operation}`);
  }
  
  getMeasurementHistory(type: string): Observable<QuantityMeasurementDTO[]> {
    return this.http.get<QuantityMeasurementDTO[]>(`${this.API_URL}/history/type/${type}`);
  }
}
