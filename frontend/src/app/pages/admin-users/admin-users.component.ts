// src/app/pages/admin-users/admin-users.component.ts
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../services/services';
import { User, PageResponse } from '../../models';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
<div class="dashboard-page">
  <div class="dashboard-header">
    <div>
      <h1>User Management</h1>
      <p>Manage farmers, customers and their access</p>
    </div>
    <a routerLink="/admin/dashboard" class="btn-outline">← Dashboard</a>
  </div>

  <!-- Role Filter Tabs -->
  <div class="tab-bar">
    <button *ngFor="let tab of tabs"
            [class.active]="activeRole === tab.value"
            (click)="setRole(tab.value)" class="tab-btn">
      {{ tab.icon }} {{ tab.label }}
    </button>
  </div>

  <!-- Search -->
  <div class="search-row">
    <input type="text" [(ngModel)]="searchTerm" placeholder="Search by name or email..."
           class="field-input" style="max-width:320px" />
  </div>

  <!-- Table -->
  <div class="table-wrap">
    <table class="data-table" *ngIf="filteredUsers().length > 0">
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Role</th>
          <th>Status</th>
          <th>Joined</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        <tr *ngFor="let user of filteredUsers()">
          <td class="font-medium">
            <div class="user-cell">
              <div class="user-cell-avatar">{{ user.name[0] }}</div>
              {{ user.name }}
            </div>
          </td>
          <td>{{ user.email }}</td>
          <td>
            <span [class]="'role-badge role-' + user.role.toLowerCase()">{{ user.role }}</span>
          </td>
          <td>
            <span [class]="'status-badge status-' + user.status.toLowerCase()">{{ user.status }}</span>
          </td>
          <td>{{ user.createdAt | date:'mediumDate' }}</td>
          <td class="table-actions">
            <button (click)="setStatus(user, 'ACTIVE')"
                    *ngIf="user.status !== 'ACTIVE'"
                    class="action-btn approve">Activate</button>
            <button (click)="setStatus(user, 'SUSPENDED')"
                    *ngIf="user.status !== 'SUSPENDED'"
                    class="action-btn delete">Suspend</button>
          </td>
        </tr>
      </tbody>
    </table>

    <div class="empty-section" *ngIf="filteredUsers().length === 0 && !loading()">
      <span class="empty-icon">👥</span>
      <p>No users found</p>
    </div>
  </div>

  <!-- Pagination -->
  <div class="pagination" *ngIf="page() && page()!.totalPages > 1">
    <button (click)="goToPage(currentPage - 1)" [disabled]="currentPage === 0" class="page-btn">‹</button>
    <span class="page-info">{{ currentPage + 1 }} / {{ page()!.totalPages }}</span>
    <button (click)="goToPage(currentPage + 1)" [disabled]="page()!.last" class="page-btn">›</button>
  </div>
</div>
  `
})
export class AdminUsersComponent implements OnInit {
  users    = signal<User[]>([]);
  page     = signal<PageResponse<User> | null>(null);
  loading  = signal(true);
  activeRole: string | undefined = undefined;
  searchTerm = '';
  currentPage = 0;

  tabs = [
    { label: 'All',       value: undefined,    icon: '👥' },
    { label: 'Farmers',   value: 'FARMER',     icon: '🌾' },
    { label: 'Customers', value: 'CUSTOMER',   icon: '🛒' },
  ];

  filteredUsers = () => {
    const term = this.searchTerm.toLowerCase();
    return this.users().filter(u =>
      u.name.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term)
    );
  };

  constructor(private adminService: AdminService) {}

  ngOnInit(): void { this.loadUsers(); }

  loadUsers(): void {
  this.loading.set(true);

  this.adminService.getUsers(this.activeRole, this.currentPage, 20).subscribe({
    next: (res: any) => {
      const pageData = res?.data ?? res;

      this.users.set(pageData?.content ?? []);
      this.page.set(pageData ?? null);
      this.loading.set(false);
    },
    error: err => {
      console.error('Failed to load users:', err);

      if (err.status === 403) {
        alert('Access denied. Please login again as ADMIN.');
      }

      this.loading.set(false);
    }
  });
}

  setRole(role: string | undefined): void {
    this.activeRole = role;
    this.currentPage = 0;
    this.loadUsers();
  }

  goToPage(p: number): void {
    this.currentPage = p;
    this.loadUsers();
  }

  setStatus(user: User, status: string): void {
    this.adminService.updateUserStatus(user.id, status).subscribe(res => {
      if (res.success) {
        this.users.update(users =>
          users.map(u => u.id === user.id ? res.data : u)
        );
      }
    });
  }
}
