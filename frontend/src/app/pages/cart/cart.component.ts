// src/app/pages/cart/cart.component.ts
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CartService, OrderService } from '../../services/services';
import { AuthService } from '../../services/auth.service';
import { CartItem } from '../../models';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule],
  template: `
<div class="cart-page">
  <div class="cart-header">
    <h1 class="page-title">🛒 Shopping Cart</h1>
    <a routerLink="/home" class="btn-continue-shop">← Continue Shopping</a>
  </div>

  <ng-container *ngIf="cart.count() > 0; else emptyCart">
    <div class="cart-layout">

      <!-- ─── Items Column ─── -->
      <div class="cart-items-col">
        <div class="cart-items-header">
          <span>{{ cart.count() }} item{{ cart.count() !== 1 ? 's' : '' }}</span>
          <button (click)="clearCart()" class="clear-cart-btn">Remove All</button>
        </div>

        <div class="cart-item" *ngFor="let item of cart.items(); trackBy: trackById">
          <img [src]="item.crop.imageUrl || 'assets/crop-placeholder.svg'"
               [alt]="item.crop.name" class="cart-item-img" />

          <div class="cart-item-info">
            <h3 class="cart-item-name">{{ item.crop.name }}</h3>
            <p class="cart-item-meta">
              <span class="meta-chip">{{ item.crop.category }}</span>
              <span>📍 {{ item.crop.location }}</span>
            </p>
            <p class="cart-item-farmer">Sold by <strong>{{ item.crop.farmerName }}</strong></p>
            <p class="cart-item-avail">
              <span [class]="item.crop.isAvailable ? 'avail-yes' : 'avail-no'">
                {{ item.crop.isAvailable ? '✓ In Stock' : '✗ Out of Stock' }}
              </span>
            </p>
          </div>

          <div class="cart-item-controls">
            <div class="qty-group">
              <button (click)="changeQty(item, item.quantityKg - 0.5)"
                      [disabled]="item.quantityKg <= 0.5" class="qty-btn">−</button>
              <span class="qty-val">{{ item.quantityKg }} kg</span>
              <button (click)="changeQty(item, item.quantityKg + 0.5)"
                      [disabled]="item.quantityKg >= item.crop.quantityKg" class="qty-btn">+</button>
            </div>
            <p class="cart-unit-price">₹{{ item.crop.pricePerKg }}/kg</p>
            <p class="cart-item-subtotal">₹{{ item.subtotal | number:'1.2-2' }}</p>
            <button (click)="removeItem(item)" class="remove-btn" title="Remove">✕</button>
          </div>
        </div>
      </div>

      <!-- ─── Summary Column ─── -->
      <div class="cart-summary-col">
        <div class="summary-card">
          <h2 class="summary-title">Order Summary</h2>

          <div class="summary-rows">
            <div class="summary-row">
              <span>Subtotal ({{ cart.count() }} items)</span>
              <span>₹{{ cart.total() | number:'1.2-2' }}</span>
            </div>
            <div class="summary-row">
              <span>Delivery Charges</span>
              <span class="text-green font-bold">FREE</span>
            </div>
            <div class="summary-row">
              <span>Platform Fee</span>
              <span class="text-green font-bold">₹0</span>
            </div>
          </div>

          <div class="summary-divider"></div>
          <div class="summary-total">
            <span>Total Amount</span>
            <span class="total-amt">₹{{ cart.total() | number:'1.2-2' }}</span>
          </div>
          <p class="savings-note">🎉 You save ₹0 (no middleman markup!)</p>

          <!-- Delivery Address Form -->
          <div class="delivery-section">
            <h3 class="delivery-title">📍 Delivery Details</h3>
            <form [formGroup]="checkoutForm">
              <div class="field-group">
                <label class="field-label">Full Delivery Address *</label>
                <textarea formControlName="deliveryAddress" rows="3"
                          placeholder="House/Flat No, Street, Area, City, State, PIN"
                          class="field-input"
                          [class.error]="isFieldError('deliveryAddress')"></textarea>
                <span class="field-error" *ngIf="isFieldError('deliveryAddress')">
                  Delivery address is required
                </span>
              </div>
              <div class="field-group">
                <label class="field-label">Order Notes (optional)</label>
                <input type="text" formControlName="notes"
                       placeholder="e.g. Leave at door, call before delivery"
                       class="field-input" />
              </div>
            </form>
          </div>

          <!-- Error / Success -->
          <div class="alert-error" *ngIf="orderError()">{{ orderError() }}</div>
          <div class="alert-success" *ngIf="orderSuccess()">
            ✅ {{ orderSuccess() }}<br>
            <small>Redirecting to orders...</small>
          </div>

          <button (click)="placeOrder()"
                  [disabled]="placing() || !!orderSuccess()"
                  class="btn-checkout">
            <ng-container *ngIf="!placing()">
              ✅ Place Order · ₹{{ cart.total() | number:'1.2-2' }}
            </ng-container>
            <span *ngIf="placing()" class="spinner"></span>
          </button>

          <div class="secure-note">
            🔒 Secure Checkout &nbsp;|&nbsp; No hidden charges
          </div>
        </div>
      </div>
    </div>
  </ng-container>

  <!-- Empty Cart -->
  <ng-template #emptyCart>
    <div class="empty-cart">
      <div class="empty-cart-icon">🛒</div>
      <h2>Your cart is empty</h2>
      <p>Add fresh crops from our marketplace to get started</p>
      <a routerLink="/home" class="btn-primary">Browse Fresh Crops</a>
    </div>
  </ng-template>
</div>
  `,
  styles: [`
    .cart-page { max-width: 1200px; margin: 0 auto; padding: 32px 24px; }
    .cart-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 28px; }
    .page-title { font-size: 26px; font-weight: 700; }
    .btn-continue-shop { font-size: 14px; color: #16a34a; font-weight: 500; }
    .btn-continue-shop:hover { text-decoration: underline; }
    .cart-layout { display: grid; grid-template-columns: 1fr 380px; gap: 28px; align-items: start; }
    @media(max-width: 900px){ .cart-layout { grid-template-columns: 1fr; } }
    .cart-items-col { display: flex; flex-direction: column; gap: 16px; }
    .cart-items-header { display: flex; justify-content: space-between; align-items: center;
      padding: 12px 0; border-bottom: 2px solid #f3f4f6; font-size: 14px; color: #6b7280; }
    .clear-cart-btn { font-size: 13px; color: #ef4444; background: none; border: none; cursor: pointer; }
    .cart-item { display: flex; gap: 16px; background: white; border-radius: 14px;
      padding: 18px; border: 1px solid #e5e7eb; box-shadow: 0 1px 3px rgba(0,0,0,.05); }
    .cart-item-img { width: 90px; height: 90px; object-fit: cover; border-radius: 10px; flex-shrink: 0; }
    .cart-item-info { flex: 1; min-width: 0; }
    .cart-item-name { font-weight: 700; font-size: 16px; margin-bottom: 6px; }
    .cart-item-meta { display: flex; align-items: center; gap: 10px; font-size: 12px; color: #6b7280; margin-bottom: 4px; }
    .meta-chip { background: #f0fdf4; color: #15803d; padding: 2px 8px; border-radius: 6px; font-weight: 500; }
    .cart-item-farmer { font-size: 13px; color: #6b7280; margin-bottom: 4px; }
    .avail-yes { color: #16a34a; font-size: 12px; font-weight: 600; }
    .avail-no  { color: #ef4444; font-size: 12px; font-weight: 600; }
    .cart-item-controls { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; flex-shrink: 0; }
    .qty-group { display: flex; align-items: center; gap: 10px; background: #f9fafb;
      border-radius: 8px; padding: 6px 12px; border: 1px solid #e5e7eb; }
    .qty-btn { width: 28px; height: 28px; border: none; background: none; font-size: 18px;
      font-weight: 300; cursor: pointer; color: #374151; transition: color .15s; }
    .qty-btn:hover:not(:disabled) { color: #16a34a; }
    .qty-btn:disabled { opacity: .3; cursor: not-allowed; }
    .qty-val { font-weight: 600; font-size: 15px; min-width: 60px; text-align: center; }
    .cart-unit-price { font-size: 12px; color: #9ca3af; }
    .cart-item-subtotal { font-size: 18px; font-weight: 800; color: #15803d; }
    .remove-btn { background: none; border: none; color: #d1d5db; font-size: 16px;
      cursor: pointer; padding: 4px 8px; transition: color .15s; }
    .remove-btn:hover { color: #ef4444; }
    /* Summary */
    .summary-card { background: white; border-radius: 16px; padding: 28px;
      border: 1px solid #e5e7eb; box-shadow: 0 4px 12px rgba(0,0,0,.07); position: sticky; top: 80px; }
    .summary-title { font-size: 20px; font-weight: 700; margin-bottom: 20px; }
    .summary-rows { display: flex; flex-direction: column; gap: 12px; }
    .summary-row { display: flex; justify-content: space-between; font-size: 14px; color: #4b5563; }
    .text-green { color: #16a34a; }
    .font-bold { font-weight: 700; }
    .summary-divider { border: none; border-top: 1px solid #f3f4f6; margin: 16px 0; }
    .summary-total { display: flex; justify-content: space-between; font-weight: 700; font-size: 16px; margin-bottom: 6px; }
    .total-amt { font-size: 22px; color: #15803d; }
    .savings-note { font-size: 12px; color: #16a34a; margin-bottom: 20px; }
    .delivery-section { margin-bottom: 20px; }
    .delivery-title { font-size: 15px; font-weight: 600; margin-bottom: 12px; }
    .field-group { margin-bottom: 12px; }
    .field-label { display: block; font-size: 12px; font-weight: 500; color: #6b7280; margin-bottom: 5px; }
    .field-input { width: 100%; padding: 10px 12px; border: 1.5px solid #e5e7eb; border-radius: 8px;
      font-size: 14px; outline: none; font-family: inherit; resize: vertical; transition: border-color .2s; }
    .field-input:focus { border-color: #22c55e; }
    .field-input.error { border-color: #ef4444; }
    .field-error { font-size: 11px; color: #ef4444; }
    .alert-error { background: #fee2e2; color: #dc2626; padding: 10px 14px;
      border-radius: 8px; font-size: 13px; margin-bottom: 12px; }
    .alert-success { background: #dcfce7; color: #15803d; padding: 10px 14px;
      border-radius: 8px; font-size: 13px; margin-bottom: 12px; }
    .btn-checkout { width: 100%; padding: 15px; background: #16a34a; color: white; border: none;
      border-radius: 12px; font-size: 16px; font-weight: 700; cursor: pointer; display: flex;
      align-items: center; justify-content: center; gap: 8px; transition: background .2s; }
    .btn-checkout:hover:not(:disabled) { background: #15803d; }
    .btn-checkout:disabled { opacity: .65; cursor: not-allowed; }
    .secure-note { text-align: center; font-size: 12px; color: #9ca3af; margin-top: 12px; }
    .empty-cart { text-align: center; padding: 80px 24px; }
    .empty-cart-icon { font-size: 80px; margin-bottom: 20px; }
    .empty-cart h2 { font-size: 26px; font-weight: 700; color: #1f2937; margin-bottom: 10px; }
    .empty-cart p { color: #6b7280; margin-bottom: 24px; font-size: 16px; }
    .btn-primary { display: inline-flex; padding: 13px 28px; background: #16a34a;
      color: white; border-radius: 10px; font-size: 15px; font-weight: 600; }
    .spinner { display: inline-block; width: 20px; height: 20px; border: 2.5px solid rgba(255,255,255,.4);
      border-top-color: white; border-radius: 50%; animation: spin .7s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `]
})
export class CartComponent implements OnInit {
  checkoutForm!: FormGroup;
  placing      = signal(false);
  orderError   = signal('');
  orderSuccess = signal('');

  constructor(
    public  cart:  CartService,
    private order: OrderService,
    private auth:  AuthService,
    private fb:    FormBuilder,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.checkoutForm = this.fb.group({
      deliveryAddress: [this.auth.currentUser()?.address || '', Validators.required],
      notes: ['']
    });
    this.cart.loadCart().subscribe();
  }

  trackById(_: number, item: CartItem) { return item.id; }

  changeQty(item: CartItem, newQty: number): void {
    if (newQty <= 0) { this.removeItem(item); return; }
    this.cart.updateItem(item.id, newQty).subscribe();
  }

  removeItem(item: CartItem): void {
    this.cart.removeItem(item.id).subscribe();
  }

  clearCart(): void {
    if (!confirm('Remove all items from cart?')) return;
    this.cart.items().forEach(i => this.cart.removeItem(i.id).subscribe());
  }

  isFieldError(field: string): boolean {
    const c = this.checkoutForm.get(field);
    return !!(c?.invalid && c?.touched);
  }

  placeOrder(): void {
    if (this.checkoutForm.invalid) { this.checkoutForm.markAllAsTouched(); return; }
    this.placing.set(true);
    this.orderError.set('');

    const payload = {
      items: this.cart.items().map(i => ({ cropId: i.crop.id, quantityKg: i.quantityKg })),
      deliveryAddress: this.checkoutForm.value.deliveryAddress,
      notes: this.checkoutForm.value.notes || ''
    };

    this.order.placeOrder(payload).subscribe({
      next: res => {
        this.placing.set(false);
        this.orderSuccess.set(`Order #${res.data.id} placed successfully!`);
        this.cart.clearLocal();
        setTimeout(() => this.router.navigate(['/customer/orders']), 2500);
      },
      error: err => {
        this.placing.set(false);
        this.orderError.set(err.error?.message || 'Failed to place order. Please try again.');
      }
    });
  }
}
