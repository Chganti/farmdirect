import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { Role } from '../models/user.model';
import { AuthService } from '../services/auth.service';

export function roleGuard(roles: Role[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    if (auth.hasRole(roles)) return true;
    const role = auth.currentUser()?.role;
    inject(Router).navigateByUrl(role === 'ADMIN' ? '/admin' : role === 'FARMER' ? '/farmer' : role === 'CUSTOMER' ? '/customer' : '/login');
    return false;
  };
}
