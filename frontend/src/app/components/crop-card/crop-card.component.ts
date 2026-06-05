import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DecimalPipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { Crop } from '../../models/crop.model';

@Component({
  selector: 'fd-crop-card',
  standalone: true,
  imports: [RouterLink, MatButtonModule, DecimalPipe],
  template: `
    <article class="card product">
      <img class="product-img" [src]="crop.imageUrl || fallback" [alt]="crop.name">
      <div class="row"><span class="badge">{{ crop.category }}</span><span class="muted">⭐ {{ crop.ratingAverage | number:'1.1-1' }} ({{ crop.ratingCount }})</span></div>
      <h3>{{ crop.name }}</h3>
      <div class="price">₹{{ crop.pricePerKg }}/kg</div>
      <p class="muted">{{ crop.location }} · {{ crop.quantityAvailable }} kg available</p>
      <a mat-raised-button color="primary" [routerLink]="['/crops', crop.id]">View Details</a>
    </article>
  `,
  styles: ['.product{display:flex;flex-direction:column;gap:10px}.row{display:flex;justify-content:space-between;gap:8px}h3{margin:6px 0 0;font-size:18px;min-height:44px}']
})
export class CropCardComponent {
  @Input({ required: true }) crop!: Crop;
  fallback = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80';
}
