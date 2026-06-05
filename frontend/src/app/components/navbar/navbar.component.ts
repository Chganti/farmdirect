import { Component, computed, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, NavigationEnd } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../services/auth.service';
import { CartService } from '../../services/services';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  searchQuery = '';
  menuOpen = false;
  private currentUrl = '';

  readonly userInitials = computed(() => {
    const n = this.auth.currentUser()?.name ?? '';
    return n.split(' ').map(x => x[0]).join('').slice(0,2).toUpperCase();
  });

  readonly dashboardLink = computed(() => {
    switch (this.auth.currentUser()?.role) {
      case 'FARMER':   return '/farmer/dashboard';
      case 'CUSTOMER': return '/customer/dashboard';
      case 'ADMIN':    return '/admin/dashboard';
      default:         return '/home';
    }
  });

  constructor(public auth: AuthService, public cart: CartService, private router: Router) {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd))
      .subscribe(e => this.currentUrl = (e as NavigationEnd).urlAfterRedirects);
  }

  isAuthPage() { return ['/login','/register'].some(p => this.currentUrl.startsWith(p)); }
  search() { if (this.searchQuery.trim()) this.router.navigate(['/home'], { queryParams: { search: this.searchQuery.trim() } }); }
  toggleMenu() { this.menuOpen = !this.menuOpen; }

  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent) { if (!(e.target as HTMLElement).closest('.user-menu')) this.menuOpen = false; }

  logout() {
    this.cart.clearLocal();
    this.auth.logout();
    this.router.navigateByUrl('/login');
   }
}
