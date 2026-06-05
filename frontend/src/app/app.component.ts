import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar.component';
import { AuthService } from './services/auth.service';
import { CartService } from './services/services';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent],
  template: `
    <app-navbar></app-navbar>
    <main><router-outlet></router-outlet></main>
    <footer class="app-footer">
      <p>🌾 FarmDirect &copy; 2024 — Fresh crops, fair prices, no middlemen.</p>
    </footer>
  `,
  styles: [`
    main { min-height: calc(100vh - 124px); }
    .app-footer { background: #1f2937; color: #9ca3af; text-align: center;
      padding: 20px; font-size: 13px; }
  `]
})
export class AppComponent implements OnInit {
  constructor(private auth: AuthService, private cart: CartService) {}
  ngOnInit() { if (this.auth.isCustomer()) this.cart.loadCart().subscribe(); }
}
