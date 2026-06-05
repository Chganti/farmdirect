// src/app/pages/farmer-dashboard/farmer-dashboard.component.ts
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CropService } from '../../services/services';
import { OrderService } from '../../services/services';
import { AuthService } from '../../services/auth.service';
import { Crop, Order, PageResponse } from '../../models';

@Component({
  selector: 'app-farmer-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
<div class="dashboard-page">
  <!-- Header -->
  <div class="dashboard-header">
    <div class="dashboard-welcome">
      <h1>Farmer Dashboard</h1>
      <p>Welcome back, <strong>{{ auth.currentUser()?.name }}</strong> 👋</p>
    </div>
    <a routerLink="/farmer/crops/new" class="btn-primary">+ List New Crop</a>
  </div>

  <!-- Stats Row -->
  <div class="stats-row">
    <div class="stat-box">
      <span class="stat-box-icon">🌾</span>
      <div>
        <p class="stat-box-num">{{ crops().length }}</p>
        <p class="stat-box-label">Active Listings</p>
      </div>
    </div>
    <div class="stat-box">
      <span class="stat-box-icon">📦</span>
      <div>
        <p class="stat-box-num">{{ orders().length }}</p>
        <p class="stat-box-label">Total Orders</p>
      </div>
    </div>
    <div class="stat-box">
      <span class="stat-box-icon">💰</span>
      <div>
        <p class="stat-box-num">₹{{ totalRevenue() | number:'1.0-0' }}</p>
        <p class="stat-box-label">Revenue</p>
      </div>
    </div>
    <div class="stat-box">
      <span class="stat-box-icon">⏳</span>
      <div>
        <p class="stat-box-num">{{ pendingOrders() }}</p>
        <p class="stat-box-label">Pending Orders</p>
      </div>
    </div>
  </div>

  <!-- My Crop Listings -->
  <section class="dashboard-section">
    <div class="section-head">
      <h2>My Crop Listings</h2>
      <a routerLink="/farmer/crops/new" class="link-btn">+ Add Crop</a>
    </div>

    <div class="table-wrap" *ngIf="crops().length > 0">
      <table class="data-table">
        <thead>
          <tr>
            <th>Image</th>
            <th>Crop Name</th>
            <th>Category</th>
            <th>Price/kg</th>
            <th>Qty (kg)</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let crop of crops()">
            <td>
              <img [src]="crop.imageUrl || '/assets/crop-placeholder.jpg'"
                   [alt]="crop.name" class="table-thumb" />
            </td>
            <td class="font-medium">{{ crop.name }}</td>
            <td><span class="cat-tag">{{ crop.category }}</span></td>
            <td>₹{{ crop.pricePerKg }}</td>
            <td>{{ crop.quantityKg }}kg</td>
            <td>
              <span [class]="'status-badge status-' + (crop.isAvailable ? 'active' : 'inactive')">
                {{ crop.isAvailable ? 'Available' : 'Out of Stock' }}
              </span>
            </td>
            <td class="table-actions">
              <a [routerLink]="['/farmer/crops', crop.id, 'edit']" class="action-btn edit">Edit</a>
              <button (click)="deleteCrop(crop)" class="action-btn delete">Delete</button>
              <a [routerLink]="['/crops', crop.id]" class="action-btn view" target="_blank">View</a>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="empty-section" *ngIf="crops().length === 0 && !loadingCrops()">
      <span class="empty-icon">🌾</span>
      <p>No crops listed yet</p>
      <a routerLink="/farmer/crops/new" class="btn-primary">List Your First Crop</a>
    </div>
  </section>

  <!-- Recent Orders -->
  <section class="dashboard-section">
    <div class="section-head">
      <h2>Recent Orders</h2>
      <a routerLink="/farmer/orders" class="link-btn">View All</a>
    </div>

    <div class="table-wrap" *ngIf="orders().length > 0">
      <table class="data-table">
        <thead>
          <tr>
            <th>Order #</th>
            <th>Customer</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Date</th>
            <th>Update Status</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let order of orders().slice(0, 5)">
            <td>#{{ order.id }}</td>
            <td>{{ order.customerName }}</td>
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
                      [disabled]="order.status === 'DELIVERED' || order.status === 'CANCELLED'">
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
    </div>

    <div class="empty-section" *ngIf="orders().length === 0 && !loadingOrders()">
      <span class="empty-icon">📦</span>
      <p>No orders received yet</p>
    </div>
  </section>
</div>
  `
})
export class FarmerDashboardComponent implements OnInit {
  crops        = signal<Crop[]>([]);
  orders       = signal<Order[]>([]);
  loadingCrops  = signal(true);
  loadingOrders = signal(true);

  totalRevenue = signal(0);
  pendingOrders = signal(0);

  constructor(
    public auth: AuthService,
    private cropService: CropService,
    private orderService: OrderService
  ) {}

  ngOnInit(): void {
    this.loadCrops();
    this.loadOrders();
  }

  loadCrops(): void {
    this.cropService.getFarmerCrops(0, 50).subscribe({
      next: res => {
        this.crops.set(res.data.content);
        this.loadingCrops.set(false);
      },
      error: () => this.loadingCrops.set(false)
    });
  }

  loadOrders(): void {
    this.orderService.getFarmerOrders(0, 50).subscribe({
      next: res => {
        this.orders.set(res.data.content);
        this.totalRevenue.set(
          res.data.content.filter(o => o.status === 'DELIVERED')
            .reduce((sum, o) => sum + o.totalPrice, 0)
        );
        this.pendingOrders.set(
          res.data.content.filter(o => o.status === 'PENDING').length
        );
        this.loadingOrders.set(false);
      },
      error: () => this.loadingOrders.set(false)
    });
  }

  deleteCrop(crop: Crop): void {
    if (!confirm(`Delete "${crop.name}"? This action cannot be undone.`)) return;
    this.cropService.deleteCrop(crop.id).subscribe({
      next: () => this.crops.update(c => c.filter(x => x.id !== crop.id)),
      error: err => alert(err.error?.message || 'Failed to delete crop')
    });
  }

  updateStatus(order: Order, status: string): void {
    this.orderService.updateOrderStatus(order.id, status).subscribe({
      next: res => {
        this.orders.update(orders =>
          orders.map(o => o.id === order.id ? res.data : o)
        );
      },
      error: err => alert(err.error?.message || 'Failed to update status')
    });
  }
}
