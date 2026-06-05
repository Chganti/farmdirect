// src/app/pages/unauthorized/unauthorized.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
<div class="unauth-page">
  <div class="unauth-card">
    <div class="unauth-icon">🔒</div>
    <h1 class="unauth-title">Access Denied</h1>
    <p class="unauth-msg">
      You don't have permission to view this page.
      <span *ngIf="!auth.isLoggedIn()"> Please log in to continue.</span>
      <span *ngIf="auth.isLoggedIn()"> This area requires a different role.</span>
    </p>
    <div class="unauth-actions">
      <a routerLink="/home" class="btn-primary">🏠 Go Home</a>
      <a routerLink="/login" class="btn-outline" *ngIf="!auth.isLoggedIn()">Sign In</a>
      <a [routerLink]="dashboardLink" class="btn-outline" *ngIf="auth.isLoggedIn()">My Dashboard</a>
    </div>
  </div>
</div>
  `,
  styles: [`
    .unauth-page {
      min-height: calc(100vh - 64px);
      display: flex; align-items: center; justify-content: center;
      padding: 24px;
    }
    .unauth-card {
      background: white;
      border-radius: 24px;
      padding: 60px 48px;
      text-align: center;
      max-width: 460px;
      width: 100%;
      border: 1px solid #e5e7eb;
      box-shadow: 0 10px 25px rgba(0,0,0,.08);
    }
    .unauth-icon { font-size: 72px; margin-bottom: 20px; }
    .unauth-title { font-size: 28px; font-weight: 700; color: #1f2937; margin-bottom: 12px; }
    .unauth-msg { color: #6b7280; font-size: 16px; line-height: 1.6; margin-bottom: 32px; }
    .unauth-actions { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; }
  `]
})
export class UnauthorizedComponent {
  constructor(public auth: AuthService) {}

  get dashboardLink(): string {
    switch (this.auth.currentUser()?.role) {
      case 'FARMER':   return '/farmer/dashboard';
      case 'CUSTOMER': return '/customer/dashboard';
      case 'ADMIN':    return '/admin/dashboard';
      default:         return '/home';
    }
  }
}
