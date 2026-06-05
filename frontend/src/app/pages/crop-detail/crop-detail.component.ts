import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DecimalPipe, NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { Crop } from '../../models/crop.model';
import { CropService } from '../../services/crop.service';
import { CartService } from '../../services/cart.service';
import { Review, ReviewService } from '../../services/review.service';
import { AuthService } from '../../services/auth.service';

@Component({
  standalone: true,
  imports: [NgIf, NgFor, FormsModule, RouterLink, MatButtonModule, MatInputModule, MatFormFieldModule, DecimalPipe],
  template: `
    <section class="page container" *ngIf="crop">
      <div class="detail-grid">
        <div class="card"><img class="main-img" [src]="crop.imageUrl || fallback" [alt]="crop.name"></div>
        <div class="card">
          <span class="badge">{{ crop.category }}</span>
          <h1>{{ crop.name }}</h1>
          <div class="price">₹{{ crop.pricePerKg }}/kg</div>
          <p class="muted">⭐ {{ crop.ratingAverage | number:'1.1-1' }} from {{ crop.ratingCount }} reviews</p>
          <p>{{ crop.description }}</p>
          <p><b>Available:</b> {{ crop.quantityAvailable }} kg</p>
          <p><b>Harvest:</b> {{ crop.harvestDate }}</p>
          <p><b>Location:</b> {{ crop.location }}</p>
          <p><b>Farmer:</b> {{ crop.farmerName }} <span class="muted">{{ crop.farmerLocation }}</span></p>
          <div class="actions" *ngIf="auth.currentUser()?.role === 'CUSTOMER'">
            <mat-form-field><mat-label>Quantity kg</mat-label><input matInput type="number" min="1" [(ngModel)]="quantity"></mat-form-field>
            <button mat-raised-button color="primary" (click)="addToCart()">Add to Cart</button>
            <a mat-stroked-button routerLink="/cart">Go to Cart</a>
          </div>
        </div>
      </div>

      <div class="card reviews">
        <h2>Reviews</h2>
        <div *ngIf="auth.currentUser()?.role === 'CUSTOMER'" class="review-form">
          <mat-form-field><mat-label>Rating</mat-label><input matInput type="number" min="1" max="5" [(ngModel)]="rating"></mat-form-field>
          <mat-form-field class="full-width"><mat-label>Comment</mat-label><input matInput [(ngModel)]="comment"></mat-form-field>
          <button mat-raised-button color="primary" (click)="addReview()">Submit</button>
        </div>
        <div *ngFor="let review of reviews" class="review"><b>{{ review.customerName }}</b> · ⭐ {{ review.rating }}<p>{{ review.comment }}</p></div>
      </div>
    </section>
  `,
  styles: ['.detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:22px;align-items:start}.main-img{width:100%;min-height:420px;max-height:520px;object-fit:cover;border-radius:18px;background:#e6eadf}h1{font-size:clamp(30px,5vw,48px);margin:12px 0}.reviews{margin-top:22px}.review{border-top:1px solid #edf0e9;padding:14px 0}.review-form{display:grid;grid-template-columns:140px 1fr auto;gap:10px;align-items:center}@media(max-width:820px){.detail-grid,.review-form{grid-template-columns:1fr}.main-img{min-height:260px}}']
})
export class CropDetailComponent implements OnInit {
  crop?: Crop; reviews: Review[] = []; quantity = 1; rating = 5; comment = '';
  fallback = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80';
  constructor(private route: ActivatedRoute, private cropService: CropService, private cart: CartService, private reviewsService: ReviewService, public auth: AuthService) {}
  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.cropService.getById(id).subscribe(crop => this.crop = crop);
    this.loadReviews(id);
  }
  addToCart() { if (this.crop) this.cart.add(this.crop, this.quantity); }
  addReview() { if (!this.crop) return; this.reviewsService.add(this.crop.id, this.rating, this.comment).subscribe(() => { this.comment = ''; this.loadReviews(this.crop!.id); }); }
  private loadReviews(cropId: number) { this.reviewsService.byCrop(cropId).subscribe(reviews => this.reviews = reviews); }
}
