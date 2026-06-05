import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';

export interface Review { id: number; cropId: number; customerId: number; customerName: string; rating: number; comment: string; createdAt: string; }

@Injectable({ providedIn: 'root' })
export class ReviewService {
  constructor(private http: HttpClient) {}
  byCrop(cropId: number) { return this.http.get<Review[]>(`${environment.apiUrl}/reviews/crop/${cropId}`); }
  add(cropId: number, rating: number, comment: string) { return this.http.post<Review>(`${environment.apiUrl}/reviews/crop/${cropId}`, { rating, comment }); }
}
