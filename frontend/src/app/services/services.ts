// src/app/services/crop.service.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { signal, computed } from '@angular/core';
import { environment } from '../../environments/environment';
import {
  ApiResponse, PageResponse, Crop, CropRequest, CropFilter,
  Review, ReviewRequest, Order, PlaceOrderRequest,
  CartItem, User, AdminAnalytics
} from '../models';

// ============================================================
// CropService
// ============================================================
@Injectable({ providedIn: 'root' })
export class CropService {
  private readonly api = environment.apiUrl;
  constructor(private http: HttpClient) {}

  getAvailableCrops(filter: CropFilter = {}): Observable<ApiResponse<PageResponse<Crop>>> {
    let params = new HttpParams();
    Object.entries(filter).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') params = params.set(k, String(v));
    });
    return this.http.get<ApiResponse<PageResponse<Crop>>>(`${this.api}/crops`, { params });
  }

  getCropById(id: number): Observable<ApiResponse<Crop>> {
    return this.http.get<ApiResponse<Crop>>(`${this.api}/crops/${id}`);
  }

  getCropReviews(cropId: number): Observable<ApiResponse<Review[]>> {
    return this.http.get<ApiResponse<Review[]>>(`${this.api}/crops/${cropId}/reviews`);
  }

  submitReview(cropId: number, req: ReviewRequest): Observable<ApiResponse<Review>> {
    return this.http.post<ApiResponse<Review>>(`${this.api}/crops/${cropId}/reviews`, req);
  }

  getFarmerCrops(page = 0, size = 10): Observable<ApiResponse<PageResponse<Crop>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<Crop>>>(`${this.api}/farmer/crops`, { params });
  }

  createCrop(req: CropRequest): Observable<ApiResponse<Crop>> {
    return this.http.post<ApiResponse<Crop>>(`${this.api}/farmer/crops`, req);
  }

  updateCrop(id: number, req: CropRequest): Observable<ApiResponse<Crop>> {
    return this.http.put<ApiResponse<Crop>>(`${this.api}/farmer/crops/${id}`, req);
  }

  deleteCrop(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/farmer/crops/${id}`);
  }

  uploadCropImage(file: File): Observable<ApiResponse<string>> {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<ApiResponse<string>>(`${this.api}/farmer/crops/upload-image`, form);
  }
}

// ============================================================
// OrderService
// ============================================================
@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly api = environment.apiUrl;
  constructor(private http: HttpClient) {}

  placeOrder(req: PlaceOrderRequest): Observable<ApiResponse<Order>> {
    return this.http.post<ApiResponse<Order>>(`${this.api}/customer/orders`, req);
  }

  getMyOrders(page = 0, size = 10): Observable<ApiResponse<PageResponse<Order>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<Order>>>(`${this.api}/customer/orders`, { params });
  }

  getFarmerOrders(page = 0, size = 10): Observable<ApiResponse<PageResponse<Order>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<Order>>>(`${this.api}/farmer/orders`, { params });
  }

  updateOrderStatus(orderId: number, status: string): Observable<ApiResponse<Order>> {
    return this.http.patch<ApiResponse<Order>>(
      `${this.api}/farmer/orders/${orderId}/status`, { status });
  }

  getAllOrders(page = 0, size = 20): Observable<ApiResponse<PageResponse<Order>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<Order>>>(`${this.api}/admin/orders`, { params });
  }
}

// ============================================================
// CartService
// ============================================================
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly api = `${environment.apiUrl}/customer/cart`;
  private _items = signal<CartItem[]>([]);
  readonly items = this._items.asReadonly();
  readonly count = computed(() => this._items().length);
  readonly total = computed(() => this._items().reduce((sum, i) => sum + i.subtotal, 0));

  constructor(private http: HttpClient) {}

  loadCart(): Observable<ApiResponse<CartItem[]>> {
    return this.http.get<ApiResponse<CartItem[]>>(this.api).pipe(
      tap(res => this._items.set(res.data ?? []))
    );
  }

  addToCart(cropId: number, quantityKg: number): Observable<ApiResponse<CartItem>> {
    return this.http.post<ApiResponse<CartItem>>(this.api, { cropId, quantityKg }).pipe(
      tap(() => this.loadCart().subscribe())
    );
  }

  updateItem(cartItemId: number, quantityKg: number): Observable<ApiResponse<CartItem>> {
    return this.http.put<ApiResponse<CartItem>>(
      `${this.api}/${cartItemId}`, { cropId: 0, quantityKg }
    ).pipe(tap(() => this.loadCart().subscribe()));
  }

  removeItem(cartItemId: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/${cartItemId}`).pipe(
      tap(() => this._items.update(items => items.filter(i => i.id !== cartItemId)))
    );
  }

  clearLocal(): void { this._items.set([]); }

  addLocalItem(crop: Crop, qty: number): void {
    this._items.update(items => {
      const existing = items.find(i => i.crop.id === crop.id);
      if (existing) {
        return items.map(i =>
          i.crop.id === crop.id
            ? { ...i, quantityKg: qty, subtotal: crop.pricePerKg * qty }
            : i
        );
      }
      return [...items, { id: Date.now(), crop, quantityKg: qty, subtotal: crop.pricePerKg * qty }];
    });
  }
}

// ============================================================
// AdminService
// ============================================================
@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly api = `${environment.apiUrl}/admin`;
  constructor(private http: HttpClient) {}

  getUsers(role?: string, page = 0, size = 20): Observable<ApiResponse<PageResponse<User>>> {
    let params = new HttpParams().set('page', page).set('size', size);
    if (role) params = params.set('role', role);
    return this.http.get<ApiResponse<PageResponse<User>>>(`${this.api}/users`, { params });
  }

  updateUserStatus(userId: number, status: string): Observable<ApiResponse<User>> {
    return this.http.patch<ApiResponse<User>>(`${this.api}/users/${userId}/status`, { status });
  }

  getAllCrops(page = 0, size = 20): Observable<ApiResponse<PageResponse<Crop>>> {
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<ApiResponse<PageResponse<Crop>>>(`${this.api}/crops`, { params });
  }

  removeCrop(cropId: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.api}/crops/${cropId}`);
  }

  getAnalytics(): Observable<ApiResponse<AdminAnalytics>> {
    return this.http.get<ApiResponse<AdminAnalytics>>(`${this.api}/analytics`);
  }
}
