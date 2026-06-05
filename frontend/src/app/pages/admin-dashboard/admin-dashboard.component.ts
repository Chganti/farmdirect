import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminService } from '../../services/services';
import { OrderService } from '../../services/services';
import { AdminAnalytics, User, Order, PageResponse } from '../../models';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
<div class="dashboard-page admin-dash">
  <div class="dashboard-header">
    <div>
      <h1>Admin Dashboard</h1>
      <p>Platform overview and management</p>
    </div>
    <a routerLink="/admin/users" class="btn-primary">Manage Users</a>
  </div>

  <!-- Analytics Cards -->
  <div class="analytics-grid" *ngIf="analytics()">
    <div class="analytics-card green">
      <div class="analytics-icon">👥</div>
      <div class="analytics-info">
        <p class="analytics-num">{{ analytics()!.totalUsers }}</p>
        <p class="analytics-label">Total Users</p>
        <p class="analytics-sub">
          {{ analytics()!.totalFarmers }} farmers · {{ analytics()!.totalCustomers }} customers
        </p>
      </div>
    </div>
    <div class="analytics-card orange">
      <div class="analytics-icon">⏳</div>
      <div class="analytics-info">
        <p class="analytics-num">{{ analytics()!.pendingFarmers }}</p>
        <p class="analytics-label">Pending Approvals</p>
        <p class="analytics-sub">Farmer accounts awaiting review</p>
      </div>
    </div>
    <div class="analytics-card blue">
      <div class="analytics-icon">🌾</div>
      <div class="analytics-info">
        <p class="analytics-num">{{ analytics()!.totalCrops }}</p>
        <p class="analytics-label">Active Listings</p>
      </div>
    </div>
    <div class="analytics-card purple">
      <div class="analytics-icon">📦</div>
      <div class="analytics-info">
        <p class="analytics-num">{{ analytics()!.totalOrders }}</p>
        <p class="analytics-label">Total Orders</p>
        <p class="analytics-sub">{{ analytics()!.ordersThisMonth }} this month</p>
      </div>
    </div>
    <div class="analytics-card teal">
      <div class="analytics-icon">💰</div>
      <div class="analytics-info">
        <p class="analytics-num">₹{{ analytics()!.totalRevenue | number:'1.0-0' }}</p>
        <p class="analytics-label">Total Revenue</p>
        <p class="analytics-sub">From delivered orders</p>
      </div>
    </div>
  </div>

  <!-- Pending Farmers Section -->
  <section class="dashboard-section" *ngIf="pendingFarmers().length > 0">
    <div class="section-head">
      <h2>⚠️ Pending Farmer Approvals</h2>
    </div>
    <div class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Joined</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let farmer of pendingFarmers()">
            <td class="font-medium">{{ farmer.name }}</td>
            <td>{{ farmer.email }}</td>
            <td>{{ farmer.createdAt | date:'mediumDate' }}</td>
            <td class="table-actions">
              <button (click)="approveUser(farmer)" class="action-btn approve">✅ Approve</button>
              <button (click)="suspendUser(farmer)" class="action-btn delete">❌ Reject</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- Category Breakdown -->
  <section class="dashboard-section" *ngIf="analytics()?.cropsByCategory?.length">
    <h2>Crops by Category</h2>
    <div class="category-bars">
      <div class="cat-bar-row" *ngFor="let cat of analytics()!.cropsByCategory">
        <span class="cat-bar-label">{{ cat.category }}</span>
        <div class="cat-bar-wrap">
          <div class="cat-bar-fill"
               [style.width.%]="(cat.count / analytics()!.totalCrops) * 100"></div>
        </div>
        <span class="cat-bar-count">{{ cat.count }}</span>
      </div>
    </div>
  </section>

  <!-- Recent Orders -->
  <section class="dashboard-section">
    <div class="section-head">
      <h2>Recent Orders</h2>
    </div>
    <div class="table-wrap" *ngIf="recentOrders().length > 0">
      <table class="data-table">
        <thead>
          <tr>
            <th>Order #</th>
            <th>Customer</th>
            <th>Amount</th>
            <th>Status</th>
            <th>Date</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let order of recentOrders()">
            <td>#{{ order.id }}</td>
            <td>{{ order.customerName }}</td>
            <td>₹{{ order.totalPrice | number:'1.2-2' }}</td>
            <td>
              <span [class]="'order-badge order-' + order.status.toLowerCase()">
                {{ order.status }}
              </span>
            </td>
            <td>{{ order.createdAt | date:'shortDate' }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</div>
  `
})
export class AdminDashboardComponent implements OnInit {
  analytics      = signal<AdminAnalytics | null>(null);
  pendingFarmers = signal<User[]>([]);
  recentOrders   = signal<Order[]>([]);

  constructor(
    private adminService: AdminService,
    private orderService: OrderService
  ) {}

  ngOnInit(): void {
    this.adminService.getAnalytics().subscribe(res => {
      if (res.success) this.analytics.set(res.data);
    });
    this.adminService.getUsers('FARMER').subscribe(res => {
      if (res.success) {
        this.pendingFarmers.set(
          res.data.content.filter(u => u.status === 'PENDING')
        );
      }
    });
    this.orderService.getAllOrders(0, 10).subscribe(res => {
      if (res.success) this.recentOrders.set(res.data.content);
    });
  }

  approveUser(user: User): void {
    this.adminService.updateUserStatus(user.id, 'ACTIVE').subscribe(res => {
      if (res.success) {
        this.pendingFarmers.update(f => f.filter(u => u.id !== user.id));
      }
    });
  }

  suspendUser(user: User): void {
    this.adminService.updateUserStatus(user.id, 'SUSPENDED').subscribe(res => {
      if (res.success) {
        this.pendingFarmers.update(f => f.filter(u => u.id !== user.id));
      }
    });
  }
}
