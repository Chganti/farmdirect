// src/app/app.routes.ts
import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/home', pathMatch: 'full' },

  // ─── Public ───────────────────────────────────────────────
  {
    path: 'home',
    loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent)
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'crops/:id',
    loadComponent: () => import('./pages/product-detail/product-detail.component').then(m => m.ProductDetailComponent)
  },
  {
    path: 'unauthorized',
    loadComponent: () => import('./pages/unauthorized/unauthorized.component').then(m => m.UnauthorizedComponent)
  },

  // ─── Customer ─────────────────────────────────────────────
  {
    path: 'customer',
    canActivate: [authGuard, roleGuard('CUSTOMER')],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/customer-dashboard/customer-dashboard.component').then(m => m.CustomerDashboardComponent)
      },
      {
        path: 'cart',
        loadComponent: () => import('./pages/cart/cart.component').then(m => m.CartComponent)
      },
      {
        path: 'orders',
        loadComponent: () => import('./pages/orders/orders.component').then(m => m.OrdersComponent)
      }
    ]
  },

  // ─── Farmer ───────────────────────────────────────────────
  {
    path: 'farmer',
    canActivate: [authGuard, roleGuard('FARMER')],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/farmer-dashboard/farmer-dashboard.component').then(m => m.FarmerDashboardComponent)
      },
      {
        path: 'crops/new',
        loadComponent: () => import('./pages/crop-form/crop-form.component').then(m => m.CropFormComponent)
      },
      {
        path: 'crops/:id/edit',
        loadComponent: () => import('./pages/crop-form/crop-form.component').then(m => m.CropFormComponent)
      },
      {
        path: 'orders',
        loadComponent: () => import('./pages/farmer-orders/farmer-orders.component').then(m => m.FarmerOrdersComponent)
      }
    ]
  },

  // ─── Admin ────────────────────────────────────────────────
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard('ADMIN')],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent)
      },
      {
        path: 'users',
        loadComponent: () => import('./pages/admin-users/admin-users.component').then(m => m.AdminUsersComponent)
      }
    ]
  },

  { path: '**', redirectTo: '/home' }
];
