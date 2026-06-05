import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { OrderService } from '../../services/services';
import { CartService } from '../../services/services';
import { Order } from '../../models';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './CustomerDashboardComponent.html',
  styles: './CustomerDashboardComponent.css'
})
export class CustomerDashboardComponent implements OnInit {
  orders       = signal<Order[]>([]);
  totalOrders  = signal(0);
  totalSpent   = signal(0);
  activeOrders = signal(0);

  constructor(
    public auth: AuthService,
    public cart: CartService,
    private orderService: OrderService
  ) {}

  ngOnInit(): void {
    this.cart.loadCart().subscribe();
    this.orderService.getMyOrders(0, 10).subscribe(res => {
      if (res.success) {
        this.orders.set(res.data.content);
        this.totalOrders.set(res.data.totalElements);
        this.totalSpent.set(res.data.content.reduce((s, o) => s + o.totalPrice, 0));
        this.activeOrders.set(res.data.content.filter(o =>
          ['PENDING', 'CONFIRMED', 'SHIPPED'].includes(o.status)).length);
      }
    });
  }
}

// ============================================================
// Cart Component
// ============================================================
import { Component as CartComp, OnInit as CartInit, signal as cartSig } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CartItem } from '../../models';

@CartComp({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule],
  template: `
<div class="cart-page">
  <h1 class="page-title">🛒 Your Cart</h1>

  <div class="cart-layout" *ngIf="cart.count() > 0; else emptyCart">
    <!-- Cart Items -->
    <div class="cart-items-col">
      <div class="cart-item" *ngFor="let item of cart.items()">
        <img [src]="item.crop.imageUrl || '/assets/crop-placeholder.jpg'"
             [alt]="item.crop.name" class="cart-item-img" />
        <div class="cart-item-info">
          <h3 class="cart-item-name">{{ item.crop.name }}</h3>
          <p class="cart-item-meta">📍 {{ item.crop.location }} · {{ item.crop.category }}</p>
          <p class="cart-item-farmer">by {{ item.crop.farmerName }}</p>
        </div>
        <div class="cart-item-qty">
          <button (click)="updateQty(item, item.quantityKg - 0.5)" class="qty-btn-sm">−</button>
          <span>{{ item.quantityKg }}kg</span>
          <button (click)="updateQty(item, item.quantityKg + 0.5)" class="qty-btn-sm">+</button>
        </div>
        <div class="cart-item-price">
          <p class="cart-unit-price">₹{{ item.crop.pricePerKg }}/kg</p>
          <p class="cart-subtotal">₹{{ item.subtotal | number:'1.2-2' }}</p>
        </div>
        <button (click)="removeItem(item)" class="cart-remove">✕</button>
      </div>
    </div>

    <!-- Order Summary -->
    <div class="cart-summary-col">
      <div class="summary-card">
        <h2>Order Summary</h2>
        <div class="summary-row">
          <span>Subtotal ({{ cart.count() }} items)</span>
          <span>₹{{ cart.total() | number:'1.2-2' }}</span>
        </div>
        <div class="summary-row">
          <span>Delivery</span>
          <span class="text-green">FREE</span>
        </div>
        <hr />
        <div class="summary-total">
          <span>Total</span>
          <span>₹{{ cart.total() | number:'1.2-2' }}</span>
        </div>

        <!-- Delivery Address -->
        <div class="delivery-form">
          <h3>Delivery Address</h3>
          <form [formGroup]="orderForm">
            <textarea formControlName="deliveryAddress" rows="3"
                      placeholder="Enter your full delivery address..."
                      class="field-input"></textarea>
            <input type="text" formControlName="notes" placeholder="Order notes (optional)"
                   class="field-input" style="margin-top:8px" />
          </form>
        </div>

        <div class="server-error" *ngIf="orderError()">{{ orderError() }}</div>
        <div class="server-success" *ngIf="orderSuccess()">{{ orderSuccess() }}</div>

        <button (click)="placeOrder()" [disabled]="placing()"
                class="btn-checkout">
          {{ placing() ? 'Placing Order...' : '✅ Place Order' }}
        </button>
        <a routerLink="/home" class="btn-continue">← Continue Shopping</a>
      </div>
    </div>
  </div>

  <ng-template #emptyCart>
    <div class="empty-cart">
      <span class="empty-icon">🛒</span>
      <h2>Your cart is empty</h2>
      <p>Add some fresh crops from our marketplace</p>
      <a routerLink="/home" class="btn-primary">Browse Crops</a>
    </div>
  </ng-template>
</div>
  `
})
export class CartComponent implements CartInit {
  orderForm!: FormGroup;
  placing     = cartSig(false);
  orderError  = cartSig('');
  orderSuccess = cartSig('');

  constructor(
    public cart: CartService,
    private orderService: OrderService,
    private router: Router,
    private fb: FormBuilder,
    public auth: AuthService
  ) {}

  ngOnInit(): void {
    this.orderForm = this.fb.group({
      deliveryAddress: [this.auth.currentUser()?.address || '', Validators.required],
      notes: ['']
    });
    this.cart.loadCart().subscribe();
  }

  updateQty(item: CartItem, newQty: number): void {
    if (newQty <= 0) { this.removeItem(item); return; }
    this.cart.updateItem(item.id, newQty).subscribe();
  }

  removeItem(item: CartItem): void {
    this.cart.removeItem(item.id).subscribe();
  }

  placeOrder(): void {
    if (this.orderForm.invalid) { this.orderForm.markAllAsTouched(); return; }
    this.placing.set(true);
    this.orderError.set('');

    const items = this.cart.items().map(i => ({
      cropId: i.crop.id, quantityKg: i.quantityKg
    }));

    this.orderService.placeOrder({
      items,
      deliveryAddress: this.orderForm.value.deliveryAddress,
      notes: this.orderForm.value.notes
    }).subscribe({
      next: res => {
        this.placing.set(false);
        this.orderSuccess.set('🎉 Order placed successfully!');
        this.cart.clearLocal();
        setTimeout(() => this.router.navigate(['/customer/orders']), 2000);
      },
      error: err => {
        this.placing.set(false);
        this.orderError.set(err.error?.message || 'Failed to place order. Please try again.');
      }
    });
  }
}
