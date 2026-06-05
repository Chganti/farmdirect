import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Subject } from 'rxjs';
import { environment } from '../../environments/environment';
import { Crop, CropCategory, CropRequest } from '../models/crop.model';

@Injectable({ providedIn: 'root' })
export class CropService {
  private priceUpdatesSubject = new Subject<{ cropId: number; pricePerKg: number }>();
  priceUpdates$ = this.priceUpdatesSubject.asObservable();

  constructor(private http: HttpClient) {}

  search(filters: { category?: CropCategory | ''; minPrice?: number; maxPrice?: number; location?: string; search?: string }) {
    let params = new HttpParams();
    Object.entries(filters).forEach(([k, v]) => { if (v !== undefined && v !== null && v !== '') params = params.set(k, String(v)); });
    return this.http.get<Crop[]>(`${environment.apiUrl}/crops`, { params });
  }

  getById(id: number) { return this.http.get<Crop>(`${environment.apiUrl}/crops/${id}`); }
  myCrops() { return this.http.get<Crop[]>(`${environment.apiUrl}/farmer/crops`); }
  create(payload: CropRequest) { return this.http.post<Crop>(`${environment.apiUrl}/farmer/crops`, payload); }
  update(id: number, payload: CropRequest) { return this.http.put<Crop>(`${environment.apiUrl}/farmer/crops/${id}`, payload); }
  updatePrice(id: number, pricePerKg: number) { return this.http.patch<Crop>(`${environment.apiUrl}/farmer/crops/${id}/price`, { pricePerKg }); }
  delete(id: number) { return this.http.delete<void>(`${environment.apiUrl}/farmer/crops/${id}`); }

  connectPriceStream(): void {
    const source = new EventSource(`${environment.apiUrl}/crops/price-stream`);
    source.addEventListener('price-update', (event: MessageEvent) => this.priceUpdatesSubject.next(JSON.parse(event.data)));
  }
}
