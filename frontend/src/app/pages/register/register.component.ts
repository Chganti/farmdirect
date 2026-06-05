// src/app/pages/register/register.component.ts
import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  template: `
<div class="auth-page register-page">
  <!-- Left: Form -->
  <div class="auth-card wide">
    <a routerLink="/home" class="auth-brand">🌾 FarmDirect</a>
    <h1 class="auth-title">Create your account</h1>
    <p class="auth-sub">Join thousands of farmers and customers across India</p>

    <!-- Role Selector -->
    <div class="role-selector">
      <button type="button"
              [class.active]="role === 'CUSTOMER'"
              (click)="role = 'CUSTOMER'"
              class="role-btn">
        🛒 I want to Buy
      </button>
      <button type="button"
              [class.active]="role === 'FARMER'"
              (click)="role = 'FARMER'"
              class="role-btn">
        🌾 I want to Sell
      </button>
    </div>

    <div class="role-note" *ngIf="role === 'FARMER'">
      ⓘ Farmer accounts are reviewed by our team before activation. Usually within 24 hours.
    </div>

    <form [formGroup]="form" (ngSubmit)="submit()" class="auth-form">
      <div class="form-row">
        <div class="field-group">
          <label class="field-label">Full Name *</label>
          <input type="text" formControlName="name"
                 placeholder="e.g. Ravi Kumar"
                 class="field-input" [class.error]="isError('name')" />
          <span class="field-error" *ngIf="isError('name')">Name must be at least 2 characters</span>
        </div>
        <div class="field-group">
          <label class="field-label">Email Address *</label>
          <input type="email" formControlName="email"
                 placeholder="you@example.com"
                 class="field-input" [class.error]="isError('email')" />
          <span class="field-error" *ngIf="isError('email')">Valid email address required</span>
        </div>
      </div>

      <div class="form-row">
        <div class="field-group">
          <label class="field-label">Password *</label>
          <div class="input-wrap">
            <input [type]="showPass ? 'text' : 'password'"
                   formControlName="password"
                   placeholder="Min 8 chars, upper, lower, digit, symbol"
                   class="field-input" [class.error]="isError('password')" />
            <button type="button" (click)="showPass = !showPass" class="eye-btn">
              {{ showPass ? '🙈' : '👁️' }}
            </button>
          </div>
          <span class="field-error" *ngIf="isError('password')">
            8+ chars with uppercase, lowercase, number &amp; special character
          </span>
        </div>
        <div class="field-group">
          <label class="field-label">Phone Number</label>
          <input type="tel" formControlName="phone"
                 placeholder="+91 98765 43210"
                 class="field-input" />
        </div>
      </div>

      <div class="field-group">
        <label class="field-label">
          {{ role === 'FARMER' ? 'Farm Location / Village *' : 'Delivery Address' }}
        </label>
        <input type="text" formControlName="address"
               [placeholder]="role === 'FARMER' ? 'e.g. Nashik, Maharashtra' : 'Street, City, State, Pincode'"
               class="field-input" />
      </div>

      <!-- Password strength indicator -->
      <div class="password-strength" *ngIf="form.get('password')?.value">
        <div class="strength-bar">
          <div class="strength-fill"
               [style.width.%]="passwordStrength.percent"
               [style.background]="passwordStrength.color">
          </div>
        </div>
        <span class="strength-label" [style.color]="passwordStrength.color">
          {{ passwordStrength.label }}
        </span>
      </div>

      <div class="server-error" *ngIf="error()">{{ error() }}</div>
      <div class="server-success" *ngIf="success()">
        {{ success() }}
        <span *ngIf="role === 'CUSTOMER'"> Redirecting to login...</span>
      </div>

      <button type="submit" [disabled]="loading() || !!success()" class="auth-btn">
        <span *ngIf="!loading()">
          {{ role === 'FARMER' ? '🌾 Register as Farmer' : '🛒 Create Account' }}
        </span>
        <span *ngIf="loading()" class="spinner"></span>
      </button>

      <p class="terms-note">
        By registering, you agree to FarmDirect's
        <a href="#">Terms of Service</a> and <a href="#">Privacy Policy</a>
      </p>
    </form>

    <p class="auth-switch">
      Already have an account? <a routerLink="/login">Sign in</a>
    </p>
  </div>

  <!-- Right: Visual -->
  <div class="auth-visual">
    <div class="visual-content">
      <h2>{{ role === 'FARMER' ? 'Grow your income' : 'Eat Fresh, Support Farmers' }}</h2>
      <p *ngIf="role === 'FARMER'">
        List your crops and connect with thousands of customers directly.
        No commission, no middlemen — you keep 100% of your earnings.
      </p>
      <p *ngIf="role === 'CUSTOMER'">
        Get the freshest vegetables, fruits and grains directly from
        verified local farmers at prices lower than the market.
      </p>

      <div class="feature-list">
        <div class="feature-item" *ngFor="let f of features[role]">
          <span class="feature-icon">{{ f.icon }}</span>
          <span>{{ f.text }}</span>
        </div>
      </div>

      <div class="testimonial" *ngIf="role === 'FARMER'">
        <p>"Since joining FarmDirect my income increased by 40%. I sell everything before it reaches the market!"</p>
        <span>— Suresh Patil, Onion Farmer, Nasik</span>
      </div>
      <div class="testimonial" *ngIf="role === 'CUSTOMER'">
        <p>"The tomatoes I got were so fresh — harvested the same morning! Better quality than any supermarket."</p>
        <span>— Priya Sharma, Customer, Bangalore</span>
      </div>
    </div>
  </div>
</div>
  `,
  styles: [`
    .register-page .auth-card.wide { max-width: 560px; min-height: 100vh; }
    .terms-note { font-size: 12px; color: #9ca3af; text-align: center; margin-top: 8px; }
    .terms-note a { color: #16a34a; }
    .feature-list { display: flex; flex-direction: column; gap: 12px; margin: 24px 0; }
    .feature-item { display: flex; align-items: center; gap: 12px; font-size: 15px; opacity: .9; }
    .feature-icon { font-size: 20px; flex-shrink: 0; }
    .password-strength { margin-top: -8px; }
    .strength-bar { height: 4px; background: #e5e7eb; border-radius: 2px; overflow: hidden; margin-bottom: 4px; }
    .strength-fill { height: 100%; border-radius: 2px; transition: width .3s, background .3s; }
    .strength-label { font-size: 12px; font-weight: 500; }
  `]
})
export class RegisterComponent {
  form!: FormGroup;
  role: 'FARMER' | 'CUSTOMER' = 'CUSTOMER';
  showPass = false;
  error   = signal('');
  success = signal('');
  loading = signal(false);

  features: Record<string, { icon: string; text: string }[]> = {
    FARMER: [
      { icon: '💰', text: 'No commission — keep 100% of your revenue' },
      { icon: '📱', text: 'Manage listings from your phone or computer' },
      { icon: '🚀', text: 'Reach thousands of customers in your area' },
      { icon: '📊', text: 'Track orders and earnings in real time' },
    ],
    CUSTOMER: [
      { icon: '🌿', text: 'Certified fresh — harvested within days' },
      { icon: '💸', text: 'Up to 40% cheaper than supermarket prices' },
      { icon: '🤝', text: 'Know exactly who grows your food' },
      { icon: '🚚', text: 'Home delivery across India' },
    ],
  };

  get passwordStrength(): { percent: number; color: string; label: string } {
    const v = this.form?.get('password')?.value ?? '';
    let score = 0;
    if (v.length >= 8)          score++;
    if (/[A-Z]/.test(v))        score++;
    if (/[a-z]/.test(v))        score++;
    if (/\d/.test(v))           score++;
    if (/[@$!%*?&]/.test(v))    score++;
    const levels = [
      { percent: 0,   color: '#e5e7eb', label: '' },
      { percent: 20,  color: '#ef4444', label: 'Very Weak' },
      { percent: 40,  color: '#f97316', label: 'Weak' },
      { percent: 60,  color: '#f59e0b', label: 'Fair' },
      { percent: 80,  color: '#84cc16', label: 'Good' },
      { percent: 100, color: '#22c55e', label: 'Strong' },
    ];
    return levels[score];
  }

  constructor(private fb: FormBuilder, private auth: AuthService, private router: Router) {
    this.buildForm();
  }

  buildForm(): void {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required,
        Validators.pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/)]],
      phone:   [''],
      address: [''],
    });
  }

  submit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.error.set('');
    this.success.set('');

    this.auth.register({ ...this.form.value, role: this.role }).subscribe({
      next: res => {
        this.loading.set(false);
        if (res.success) {
          this.success.set(res.message || 'Account created successfully!');
          setTimeout(() => this.router.navigate(['/login']), 2500);
        }
      },
      error: err => {
        this.loading.set(false);
        this.error.set(err.error?.message || 'Registration failed. Please try again.');
      }
    });
  }

  isError(field: string): boolean {
    const c = this.form.get(field);
    return !!(c?.invalid && c?.touched);
  }
}
