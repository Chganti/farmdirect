import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { CartItem, Order, OrderItem, OrderStatus } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class OrderService {
  constructor(private http: HttpClient) {}
  place(items: CartItem[]) { return this.http.post<Order>(`${environment.apiUrl}/orders`, { items: items.map(i => ({ cropId: i.cropId, quantity: i.quantity })) }); }
  myOrders() { return this.http.get<Order[]>(`${environment.apiUrl}/orders`); }
  farmerOrders() { return this.http.get<OrderItem[]>(`${environment.apiUrl}/farmer/orders`); }
  updateItemStatus(itemId: number, status: OrderStatus) { return this.http.patch<OrderItem>(`${environment.apiUrl}/farmer/orders/items/${itemId}/status`, { status }); }
}
