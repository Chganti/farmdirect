// src/app/pages/home/home.component.ts
import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CropService } from '../../services/services';
import { Crop, CropCategory, CropFilter, PageResponse } from '../../models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
<div class="page-home">
  <!-- Hero Banner -->
  <section class="hero-banner">
    <div class="hero-content">
      <span class="hero-badge">🌱 Fresh From the Farm</span>
      <h1 class="hero-title">Farm-Fresh Crops<br><span class="hero-accent">Direct to Your Door</span></h1>
      <p class="hero-subtitle">Skip the middleman. Buy directly from verified local farmers.</p>
      <div class="hero-search">
        <input type="text" placeholder="What are you looking for? e.g. tomatoes, wheat..."
               [(ngModel)]="filter.search" (keyup.enter)="applyFilter()" class="hero-search-input" />
        <button (click)="applyFilter()" class="hero-search-btn">Search</button>
      </div>
      <div class="hero-categories">
        <button *ngFor="let cat of categories"
                [class.active]="filter.category === cat.value"
                (click)="selectCategory(cat.value)" class="cat-chip">
          {{ cat.icon }} {{ cat.label }}
        </button>
      </div>
    </div>
    <div class="hero-visual">
      <div class="hero-blob"></div>
      <div class="hero-stats">
        <div class="stat-card"><span class="stat-num">500+</span><span class="stat-label">Farmers</span></div>
        <div class="stat-card"><span class="stat-num">1200+</span><span class="stat-label">Products</span></div>
        <div class="stat-card"><span class="stat-num">50k+</span><span class="stat-label">Customers</span></div>
      </div>
    </div>
  </section>

  <!-- Filters + Listings -->
  <section class="listings-section">
    <div class="listings-container">

      <!-- Sidebar Filter -->
      <aside class="filter-sidebar">
        <h3 class="filter-title">Filters</h3>

        <div class="filter-group">
          <label class="filter-label">Location</label>
          <input type="text" [(ngModel)]="filter.location" placeholder="City or state..."
                 class="filter-input" (change)="applyFilter()" />
        </div>

        <div class="filter-group">
          <label class="filter-label">Price Range (₹/kg)</label>
          <div class="price-range">
            <input type="number" [(ngModel)]="filter.minPrice" placeholder="Min"
                   class="filter-input" (change)="applyFilter()" />
            <span>—</span>
            <input type="number" [(ngModel)]="filter.maxPrice" placeholder="Max"
                   class="filter-input" (change)="applyFilter()" />
          </div>
        </div>

        <div class="filter-group">
          <label class="filter-label">Sort By</label>
          <select [(ngModel)]="filter.sortBy" (change)="applyFilter()" class="filter-input">
            <option value="createdAt">Newest</option>
            <option value="pricePerKg">Price</option>
            <option value="avgRating">Rating</option>
          </select>
        </div>

        <button (click)="resetFilters()" class="reset-btn">Reset Filters</button>
      </aside>

      <!-- Product Grid -->
      <div class="product-area">
        <div class="product-area-header">
          <p class="result-count">
            {{ page()?.totalElements ?? 0 }} crops found
            <span *ngIf="filter.search"> for "<b>{{ filter.search }}</b>"</span>
          </p>
          <div class="sort-mobile">
            <select [(ngModel)]="filter.sortDir" (change)="applyFilter()" class="filter-input">
              <option value="desc">Newest First</option>
              <option value="asc">Oldest First</option>
            </select>
          </div>
        </div>

        <!-- Loading skeleton -->
        <div class="product-grid" *ngIf="loading()">
          <div class="product-card skeleton" *ngFor="let i of [1,2,3,4,5,6,7,8]"></div>
        </div>

        <!-- Products -->
        <div class="product-grid" *ngIf="!loading()">
          <a [routerLink]="['/crops', crop.id]" class="product-card"
             *ngFor="let crop of crops()">
            <div class="card-image-wrap">
              <img [src]="crop.imageUrl || '/assets/crop-placeholder.jpg'"
                   [alt]="crop.name" class="card-image" loading="lazy" />
              <span class="card-category">{{ crop.category }}</span>
              <span class="card-badge-out" *ngIf="!crop.isAvailable">Out of Stock</span>
            </div>
            <div class="card-body">
              <h3 class="card-title">{{ crop.name }}</h3>
              <p class="card-farmer">
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24"
                     fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg>
                {{ crop.farmerName }}
              </p>
              <p class="card-location">📍 {{ crop.location }}</p>
              <div class="card-rating" *ngIf="crop.totalReviews > 0">
                <span class="stars">{{ getStars(crop.avgRating) }}</span>
                <span class="rating-count">({{ crop.totalReviews }})</span>
              </div>
              <div class="card-footer">
                <span class="card-price">₹{{ crop.pricePerKg }}<small>/kg</small></span>
                <span class="card-qty">{{ crop.quantityKg }}kg left</span>
              </div>
            </div>
          </a>

          <!-- Empty state -->
          <div class="empty-state" *ngIf="crops().length === 0">
            <span class="empty-icon">🌾</span>
            <h3>No crops found</h3>
            <p>Try adjusting your filters or search term</p>
            <button (click)="resetFilters()" class="btn-primary">Clear Filters</button>
          </div>
        </div>

        <!-- Pagination -->
        <div class="pagination" *ngIf="page() && page()!.totalPages > 1">
          <button (click)="goToPage(currentPage - 1)" [disabled]="currentPage === 0" class="page-btn">
            ‹
          </button>
          <button *ngFor="let p of getPageNumbers()"
                  (click)="goToPage(p)"
                  [class.active]="p === currentPage"
                  class="page-btn">
            {{ p + 1 }}
          </button>
          <button (click)="goToPage(currentPage + 1)"
                  [disabled]="page()?.last" class="page-btn">›</button>
        </div>
      </div>
    </div>
  </section>
</div>
  `
})
export class HomeComponent implements OnInit {
  crops    = signal<Crop[]>([]);
  page     = signal<PageResponse<Crop> | null>(null);
  loading  = signal(true);
  currentPage = 0;

  filter: CropFilter = { page: 0, size: 12, sortBy: 'createdAt', sortDir: 'desc' };

  categories = [
    { label: 'Vegetables', value: 'VEGETABLES' as CropCategory, icon: '🥦' },
    { label: 'Fruits',     value: 'FRUITS'     as CropCategory, icon: '🍎' },
    { label: 'Grains',     value: 'GRAINS'     as CropCategory, icon: '🌾' },
    { label: 'Pulses',     value: 'PULSES'     as CropCategory, icon: '🫘' },
    { label: 'Spices',     value: 'SPICES'     as CropCategory, icon: '🌶️' },
    { label: 'Dairy',      value: 'DAIRY'      as CropCategory, icon: '🥛' },
  ];

  constructor(
    private cropService: CropService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['search']) this.filter.search = params['search'];
      this.applyFilter();
    });
  }

  applyFilter(): void {
    this.loading.set(true);
    this.filter.page = this.currentPage;
    this.cropService.getAvailableCrops(this.filter).subscribe({
      next: res => {
        this.crops.set(res.data.content);
        this.page.set(res.data);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  selectCategory(cat: CropCategory): void {
    this.filter.category = this.filter.category === cat ? undefined : cat;
    this.currentPage = 0;
    this.applyFilter();
  }

  resetFilters(): void {
    this.filter = { page: 0, size: 12, sortBy: 'createdAt', sortDir: 'desc' };
    this.currentPage = 0;
    this.applyFilter();
  }

  goToPage(p: number): void {
    this.currentPage = p;
    this.applyFilter();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getPageNumbers(): number[] {
    const total = this.page()?.totalPages ?? 1;
    return Array.from({ length: Math.min(total, 7) }, (_, i) => i);
  }

  getStars(rating: number): string {
    return '★'.repeat(Math.round(rating)) + '☆'.repeat(5 - Math.round(rating));
  }
}
