// src/app/pages/farmer-orders/farmer-orders.component.ts
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrderService } from '../../services/services';
import { Order } from '../../models';

@Component({
  selector: 'app-farmer-orders',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
<div class="dashboard-page">
  <div class="dashboard-header">
    <div>
      <h1>Orders</h1>
      <p>Manage orders placed for your crops</p>
    </div>
    <a routerLink="/farmer/dashboard" class="btn-outline">← Dashboard</a>
  </div>

  <!-- Status Filter -->
  <div class="tab-bar">
    <button *ngFor="let s of statuses"
            [class.active]="activeStatus === s"
            (click)="activeStatus = s" class="tab-btn">
      {{ s === 'ALL' ? 'All Orders' : s }}
    </button>
  </div>

  <div class="table-wrap">
    <table class="data-table" *ngIf="filteredOrders().length > 0">
      <thead>
        <tr>
          <th>Order #</th>
          <th>Customer</th>
          <th>Items</th>
          <th>Amount</th>
          <th>Status</th>
          <th>Date</th>
          <th>Update</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let order of filteredOrders()">
          <td class="font-medium">#{{ order.id }}</td>
          <td>{{ order.customerName }}</td>
          <td>
            <span *ngFor="let item of order.items" class="order-item-tag">
              {{ item.cropName }} ({{ item.quantityKg }}kg)
            </span>
          </td>
          <td>₹{{ order.totalPrice | number:'1.2-2' }}</td>
          <td>
            <span [class]="'order-badge order-' + order.status.toLowerCase()">
              {{ order.status }}
            </span>
          </td>
          <td>{{ order.createdAt | date:'shortDate' }}</td>
          <td>
            <select (change)="updateStatus(order, $any($event.target).value)"
                    [value]="order.status" class="status-select"
                    [disabled]="['DELIVERED','CANCELLED'].includes(order.status)">
              <option value="PENDING">PENDING</option>
              <option value="CONFIRMED">CONFIRMED</option>
              <option value="SHIPPED">SHIPPED</option>
              <option value="DELIVERED">DELIVERED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </td>
        </tr>
      </tbody>
    </table>

    <div class="empty-section" *ngIf="filteredOrders().length === 0 && !loading()">
      <span class="empty-icon">📦</span>
      <p>No orders found for this status</p>
    </div>
  </div>
</div>
  `
})
export class FarmerOrdersComponent implements OnInit {
  orders      = signal<Order[]>([]);
  loading     = signal(true);
  activeStatus = 'ALL';
  statuses = ['ALL', 'PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  filteredOrders = () => {
    if (this.activeStatus === 'ALL') return this.orders();
    return this.orders().filter(o => o.status === this.activeStatus);
  };

  constructor(private orderService: OrderService) {}

  ngOnInit(): void {
    this.orderService.getFarmerOrders(0, 100).subscribe({
      next: res => { this.orders.set(res.data.content); this.loading.set(false); },
      error: () => this.loading.set(false)
    });
  }

  updateStatus(order: Order, status: string): void {
    this.orderService.updateOrderStatus(order.id, status).subscribe(res => {
      if (res.success) {
        this.orders.update(orders =>
          orders.map(o => o.id === order.id ? res.data : o)
        );
      }
    });
  }
}
