import { Injectable, computed, signal } from '@angular/core';
import { Crop } from '../models/crop.model';
import { CartItem } from '../models/order.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private key = 'farmdirect_cart';
  private itemsSignal = signal<CartItem[]>(this.read());
  items = computed(() => this.itemsSignal());
  total = computed(() => this.itemsSignal().reduce((sum, i) => sum + i.pricePerKg * i.quantity, 0));

  add(crop: Crop, quantity: number) {
    const items = [...this.itemsSignal()];
    const existing = items.find(i => i.cropId === crop.id);
    if (existing) existing.quantity += quantity;
    else items.push({ cropId: crop.id, cropName: crop.name, pricePerKg: crop.pricePerKg, quantity, imageUrl: crop.imageUrl });
    this.save(items);
  }

  update(cropId: number, quantity: number) { this.save(this.itemsSignal().map(i => i.cropId === cropId ? { ...i, quantity } : i).filter(i => i.quantity > 0)); }
  clear() { this.save([]); }
  private save(items: CartItem[]) { localStorage.setItem(this.key, JSON.stringify(items)); this.itemsSignal.set(items); }
  private read(): CartItem[] { const raw = localStorage.getItem(this.key); return raw ? JSON.parse(raw) as CartItem[] : []; }
}
