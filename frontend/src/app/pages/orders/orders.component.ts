// src/app/pages/orders/orders.component.ts
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { OrderService } from '../../services/services';
import { Order, PageResponse } from '../../models';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
<div class="dashboard-page">
  <div class="dashboard-header">
    <div>
      <h1>My Orders</h1>
      <p>Track all your crop purchases</p>
    </div>
    <a routerLink="/home" class="btn-primary">🛒 Continue Shopping</a>
  </div>

  <!-- Status Filter Tabs -->
  <div class="tab-bar">
    <button *ngFor="let tab of tabs"
            [class.active]="activeStatus === tab.value"
            (click)="setStatus(tab.value)"
            class="tab-btn">
      {{ tab.icon }} {{ tab.label }}
      <span class="tab-count" *ngIf="countByStatus(tab.value) > 0">
        {{ countByStatus(tab.value) }}
      </span>
    </button>
  </div>

  <!-- Loading -->
  <div class="loading-state" *ngIf="loading()">
    <div class="spinner-lg"></div>
    <p>Loading orders...</p>
  </div>

  <!-- Orders List -->
  <div class="orders-full-list" *ngIf="!loading()">
    <div class="order-full-card" *ngFor="let order of filteredOrders()">
      <!-- Order Header -->
      <div class="order-full-header">
        <div class="order-full-id">
          <span class="order-number">Order #{{ order.id }}</span>
          <span class="order-full-date">Placed on {{ order.createdAt | date:'longDate' }}</span>
        </div>
        <div class="order-full-meta">
          <span [class]="'order-badge order-' + order.status.toLowerCase()">
            {{ order.status }}
          </span>
          <span class="order-full-total">₹{{ order.totalPrice | number:'1.2-2' }}</span>
        </div>
      </div>

      <!-- Order Items -->
      <div class="order-items-list">
        <div class="order-item-row" *ngFor="let item of order.items">
          <img [src]="item.cropImageUrl || '/assets/crop-placeholder.jpg'"
               [alt]="item.cropName" class="order-item-img" />
          <div class="order-item-details">
            <p class="order-item-name">{{ item.cropName }}</p>
            <p class="order-item-qty">{{ item.quantityKg }} kg × ₹{{ item.pricePerKg }}/kg</p>
          </div>
          <span class="order-item-sub">₹{{ item.subtotal | number:'1.2-2' }}</span>
        </div>
      </div>

      <!-- Order Footer -->
      <div class="order-full-footer">
        <div class="order-delivery-info">
          <span class="order-addr-label">📍 Delivery Address:</span>
          <span class="order-addr">{{ order.deliveryAddress }}</span>
        </div>

        <!-- Status Timeline -->
        <div class="status-timeline">
          <div *ngFor="let step of statusSteps; let i = index"
               [class]="'timeline-step ' + getStepClass(order.status, step.status)">
            <div class="timeline-dot">{{ step.icon }}</div>
            <span class="timeline-label">{{ step.label }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty state -->
    <div class="empty-state-full" *ngIf="filteredOrders().length === 0">
      <span class="empty-icon">📦</span>
      <h3>No {{ activeStatus === 'ALL' ? '' : activeStatus.toLowerCase() }} orders</h3>
      <p>{{ activeStatus === 'ALL' ? 'You haven\'t placed any orders yet' : 'No orders with this status' }}</p>
      <a routerLink="/home" class="btn-primary">Browse Crops</a>
    </div>
  </div>

  <!-- Pagination -->
  <div class="pagination" *ngIf="page() && page()!.totalPages > 1">
    <button (click)="goToPage(currentPage - 1)" [disabled]="currentPage === 0" class="page-btn">‹ Prev</button>
    <span class="page-info">Page {{ currentPage + 1 }} of {{ page()!.totalPages }}</span>
    <button (click)="goToPage(currentPage + 1)" [disabled]="page()!.last" class="page-btn">Next ›</button>
  </div>
</div>
  `,
  styles: [`
    .orders-full-list { display: flex; flex-direction: column; gap: 20px; }
    .order-full-card {
      background: white;
      border-radius: 16px;
      border: 1px solid #e5e7eb;
      overflow: hidden;
      box-shadow: 0 1px 2px rgba(0,0,0,.05);
    }
    .order-full-header {
      display: flex; align-items: center; justify-content: space-between;
      padding: 16px 20px;
      background: #f9fafb;
      border-bottom: 1px solid #e5e7eb;
      flex-wrap: wrap; gap: 10px;
    }
    .order-number { font-weight: 700; font-size: 16px; }
    .order-full-date { font-size: 12px; color: #6b7280; display: block; margin-top: 2px; }
    .order-full-meta { display: flex; align-items: center; gap: 12px; }
    .order-full-total { font-weight: 700; font-size: 18px; color: #15803d; }
    .order-items-list { padding: 16px 20px; display: flex; flex-direction: column; gap: 12px; }
    .order-item-row {
      display: flex; align-items: center; gap: 14px;
      padding: 10px;
      background: #f9fafb;
      border-radius: 10px;
    }
    .order-item-img { width: 60px; height: 60px; object-fit: cover; border-radius: 8px; flex-shrink: 0; }
    .order-item-details { flex: 1; }
    .order-item-name { font-weight: 600; font-size: 14px; }
    .order-item-qty { font-size: 13px; color: #6b7280; margin-top: 2px; }
    .order-item-sub { font-weight: 700; color: #15803d; font-size: 15px; white-space: nowrap; }
    .order-full-footer {
      padding: 16px 20px;
      border-top: 1px solid #f3f4f6;
      display: flex; flex-wrap: wrap; gap: 20px; align-items: center;
    }
    .order-delivery-info { flex: 1; font-size: 13px; color: #6b7280; }
    .order-addr-label { font-weight: 500; }
    .order-addr { margin-left: 4px; }
    .status-timeline {
      display: flex; align-items: center; gap: 0;
    }
    .timeline-step {
      display: flex; flex-direction: column; align-items: center;
      gap: 4px; position: relative; flex: 1; min-width: 64px;
    }
    .timeline-step:not(:last-child)::after {
      content: '';
      position: absolute;
      top: 16px; left: 50%; width: 100%; height: 2px;
      background: #e5e7eb;
      z-index: 0;
    }
    .timeline-step.done:not(:last-child)::after { background: #22c55e; }
    .timeline-dot {
      width: 32px; height: 32px;
      border-radius: 50%;
      background: #e5e7eb;
      display: flex; align-items: center; justify-content: center;
      font-size: 14px; z-index: 1; position: relative;
    }
    .timeline-step.done .timeline-dot { background: #22c55e; }
    .timeline-step.active .timeline-dot { background: #16a34a; box-shadow: 0 0 0 4px #dcfce7; }
    .timeline-step.cancelled .timeline-dot { background: #ef4444; }
    .timeline-label { font-size: 11px; color: #9ca3af; text-align: center; }
    .timeline-step.done .timeline-label,
    .timeline-step.active .timeline-label { color: #15803d; font-weight: 600; }
    .tab-count {
      display: inline-flex;
      background: #16a34a;
      color: white;
      font-size: 11px;
      font-weight: 700;
      padding: 1px 6px;
      border-radius: 99px;
      margin-left: 4px;
    }
    .loading-state { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 60px; color: #6b7280; }
    .empty-state-full {
      text-align: center;
      padding: 80px 24px;
      background: white;
      border-radius: 16px;
      border: 1px solid #e5e7eb;
    }
    .empty-state-full .empty-icon { font-size: 56px; display: block; margin-bottom: 16px; }
    .empty-state-full h3 { font-size: 20px; font-weight: 600; color: #1f2937; margin-bottom: 8px; }
    .empty-state-full p { color: #6b7280; margin-bottom: 20px; }
  `]
})
export class OrdersComponent implements OnInit {
  allOrders   = signal<Order[]>([]);
  page        = signal<PageResponse<Order> | null>(null);
  loading     = signal(true);
  activeStatus = 'ALL';
  currentPage  = 0;

  tabs = [
    { label: 'All',       value: 'ALL',       icon: '📦' },
    { label: 'Pending',   value: 'PENDING',   icon: '⏳' },
    { label: 'Confirmed', value: 'CONFIRMED', icon: '✅' },
    { label: 'Shipped',   value: 'SHIPPED',   icon: '🚚' },
    { label: 'Delivered', value: 'DELIVERED', icon: '🎉' },
    { label: 'Cancelled', value: 'CANCELLED', icon: '❌' },
  ];

  statusSteps = [
    { status: 'PENDING',   icon: '🕐', label: 'Ordered' },
    { status: 'CONFIRMED', icon: '✅', label: 'Confirmed' },
    { status: 'SHIPPED',   icon: '🚚', label: 'Shipped' },
    { status: 'DELIVERED', icon: '🎉', label: 'Delivered' },
  ];

  filteredOrders = () => {
    if (this.activeStatus === 'ALL') return this.allOrders();
    return this.allOrders().filter(o => o.status === this.activeStatus);
  };

  countByStatus(status: string): number {
    if (status === 'ALL') return 0;
    return this.allOrders().filter(o => o.status === status).length;
  }

  constructor(private orderService: OrderService) {}

  ngOnInit(): void { this.loadOrders(); }

  loadOrders(): void {
    this.loading.set(true);
    this.orderService.getMyOrders(this.currentPage, 20).subscribe({
      next: res => {
        this.allOrders.set(res.data.content);
        this.page.set(res.data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  setStatus(status: string): void { this.activeStatus = status; }

  goToPage(p: number): void {
    this.currentPage = p;
    this.loadOrders();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getStepClass(orderStatus: string, stepStatus: string): string {
    const order = ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'];
    if (orderStatus === 'CANCELLED') {
      return stepStatus === 'PENDING' ? 'cancelled' : '';
    }
    const orderIdx = order.indexOf(orderStatus);
    const stepIdx  = order.indexOf(stepStatus);
    if (stepIdx < orderIdx)  return 'done';
    if (stepIdx === orderIdx) return 'active';
    return '';
  }
}
