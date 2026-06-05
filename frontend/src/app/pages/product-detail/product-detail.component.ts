// src/app/pages/product-detail/product-detail.component.ts
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CropService } from '../../services/services';
import { CartService } from '../../services/services';
import { AuthService } from '../../services/auth.service';
import { Crop, Review } from '../../models';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
<div class="detail-page" *ngIf="crop(); else loadingTpl">
  <div class="detail-breadcrumb">
    <a routerLink="/home">Home</a> › <a routerLink="/home">{{ crop()!.category }}</a> › {{ crop()!.name }}
  </div>

  <div class="detail-container">
    <!-- Left: Image -->
    <div class="detail-image-col">
      <div class="detail-image-wrap">
        <img [src]="crop()!.imageUrl || '/assets/crop-placeholder.jpg'"
             [alt]="crop()!.name" class="detail-image" />
        <span class="detail-category-badge">{{ crop()!.category }}</span>
      </div>
      <div class="detail-farmer-card">
        <div class="farmer-avatar">{{ crop()!.farmerName[0] }}</div>
        <div class="farmer-info">
          <p class="farmer-label">Sold by</p>
          <p class="farmer-name">{{ crop()!.farmerName }}</p>
          <p class="farmer-email">{{ crop()!.farmerEmail }}</p>
        </div>
      </div>
    </div>

    <!-- Right: Details -->
    <div class="detail-info-col">
      <h1 class="detail-title">{{ crop()!.name }}</h1>

      <div class="detail-rating" *ngIf="crop()!.totalReviews > 0">
        <span class="stars-lg">{{ getStars(crop()!.avgRating) }}</span>
        <span class="rating-text">{{ crop()!.avgRating | number:'1.1-1' }} ({{ crop()!.totalReviews }} reviews)</span>
      </div>

      <div class="detail-price-block">
        <span class="detail-price">₹{{ crop()!.pricePerKg }}</span>
        <span class="detail-per-unit">/kg</span>
      </div>

      <div class="detail-meta">
        <div class="meta-item">
          <span class="meta-icon">📍</span>
          <span>{{ crop()!.location }}</span>
        </div>
        <div class="meta-item">
          <span class="meta-icon">🗓️</span>
          <span>Harvested: {{ crop()!.harvestDate | date:'mediumDate' }}</span>
        </div>
        <div class="meta-item">
          <span class="meta-icon">📦</span>
          <span>{{ crop()!.quantityKg }}kg available</span>
        </div>
      </div>

      <div class="detail-description" *ngIf="crop()!.description">
        <h3>About this crop</h3>
        <p>{{ crop()!.description }}</p>
      </div>

      <!-- Add to Cart (customer only) -->
      <div class="cart-action" *ngIf="auth.isCustomer() && crop()!.isAvailable">
        <div class="qty-selector">
          <label class="qty-label">Quantity (kg)</label>
          <div class="qty-controls">
            <button (click)="decreaseQty()" class="qty-btn">−</button>
            <input type="number" [(ngModel)]="quantity" min="0.5" step="0.5"
                   [max]="crop()!.quantityKg" class="qty-input" />
            <button (click)="increaseQty()" class="qty-btn">+</button>
          </div>
        </div>
        <div class="cart-total">
          <span>Total: </span>
          <strong>₹{{ (quantity * crop()!.pricePerKg) | number:'1.2-2' }}</strong>
        </div>
        <div class="cart-buttons">
          <button (click)="addToCart()" [disabled]="cartLoading()" class="btn-add-cart">
            🛒 {{ cartLoading() ? 'Adding...' : 'Add to Cart' }}
          </button>
          <button (click)="buyNow()" class="btn-buy-now">⚡ Buy Now</button>
        </div>
        <div class="cart-success" *ngIf="cartAdded()">✅ Added to cart!</div>
      </div>

      <div class="out-of-stock" *ngIf="!crop()!.isAvailable">
        <span>❌ Out of Stock</span>
      </div>

      <div class="login-prompt" *ngIf="!auth.isLoggedIn()">
        <a routerLink="/login">Login as Customer</a> to purchase this crop
      </div>

      <div class="farmer-prompt" *ngIf="auth.isFarmer()">
        🌾 You're browsing as a farmer. Switch to a customer account to place orders.
      </div>
    </div>
  </div>

  <!-- Reviews Section -->
  <section class="reviews-section">
    <h2 class="reviews-title">Customer Reviews</h2>

    <!-- Write a review -->
    <div class="write-review" *ngIf="auth.isCustomer()">
      <h3>Share your experience</h3>
      <div class="star-input">
        <span *ngFor="let s of [1,2,3,4,5]"
              (click)="myRating = s"
              [class.filled]="s <= myRating"
              class="star-btn">★</span>
      </div>
      <textarea [(ngModel)]="myComment" rows="3" placeholder="Tell others about this crop..."
                class="review-textarea"></textarea>
      <button (click)="submitReview()" [disabled]="myRating === 0 || reviewLoading()"
              class="btn-review">
        {{ reviewLoading() ? 'Submitting...' : 'Submit Review' }}
      </button>
      <div class="review-error" *ngIf="reviewError()">{{ reviewError() }}</div>
    </div>

    <!-- Reviews list -->
    <div class="reviews-list">
      <div class="review-card" *ngFor="let review of reviews()">
        <div class="review-header">
          <div class="reviewer-avatar">{{ review.customerName[0] }}</div>
          <div class="reviewer-info">
            <p class="reviewer-name">{{ review.customerName }}</p>
            <p class="review-date">{{ review.createdAt | date:'mediumDate' }}</p>
          </div>
          <span class="review-stars">{{ getStars(review.rating) }}</span>
        </div>
        <p class="review-comment" *ngIf="review.comment">{{ review.comment }}</p>
      </div>
      <div class="no-reviews" *ngIf="reviews().length === 0">
        No reviews yet. Be the first to review!
      </div>
    </div>
  </section>
</div>

<ng-template #loadingTpl>
  <div class="detail-loading">
    <div class="spinner-lg"></div>
    <p>Loading crop details...</p>
  </div>
</ng-template>
  `
})
export class ProductDetailComponent implements OnInit {
  crop      = signal<Crop | null>(null);
  reviews   = signal<Review[]>([]);
  quantity  = 1;
  myRating  = 0;
  myComment = '';
  cartLoading  = signal(false);
  cartAdded    = signal(false);
  reviewLoading = signal(false);
  reviewError   = signal('');

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private cropService: CropService,
    public auth: AuthService,
    private cart: CartService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.cropService.getCropById(id).subscribe(res => {
      if (res.success) this.crop.set(res.data);
    });
    this.cropService.getCropReviews(id).subscribe(res => {
      if (res.success) this.reviews.set(res.data);
    });
  }

  addToCart(): void {
    if (!this.crop()) return;
    this.cartLoading.set(true);
    this.cart.addToCart(this.crop()!.id, this.quantity).subscribe({
      next: () => {
        this.cartLoading.set(false);
        this.cartAdded.set(true);
        setTimeout(() => this.cartAdded.set(false), 3000);
      },
      error: () => this.cartLoading.set(false)
    });
  }

  buyNow(): void {
    if (!this.crop()) return;
    this.cart.addLocalItem(this.crop()!, this.quantity);
    this.router.navigate(['/customer/cart']);
  }

  submitReview(): void {
    if (this.myRating === 0) return;
    this.reviewLoading.set(true);
    this.reviewError.set('');
    this.cropService.submitReview(this.crop()!.id, {
      rating: this.myRating, comment: this.myComment
    }).subscribe({
      next: res => {
        this.reviewLoading.set(false);
        this.reviews.update(r => [res.data, ...r]);
        this.myRating = 0;
        this.myComment = '';
      },
      error: err => {
        this.reviewLoading.set(false);
        this.reviewError.set(err.error?.message || 'Failed to submit review');
      }
    });
  }

  increaseQty(): void {
    if (this.quantity < (this.crop()?.quantityKg ?? 999)) this.quantity += 0.5;
  }
  decreaseQty(): void {
    if (this.quantity > 0.5) this.quantity -= 0.5;
  }

  getStars(rating: number): string {
    return '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
  }
}
