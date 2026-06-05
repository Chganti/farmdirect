// src/app/guards/auth.guard.ts
import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { UserRole } from '../models';

/** Requires user to be logged in */
export const authGuard: CanActivateFn = () => {
  const auth   = inject(AuthService);
  const router = inject(Router);
  if (auth.isLoggedIn()) return true;
  router.navigate(['/login']);
  return false;
};

/** Requires user to have one of the specified roles */
export function roleGuard(...roles: UserRole[]): CanActivateFn {
  return () => {
    const auth   = inject(AuthService);
    const router = inject(Router);
    const user   = auth.currentUser();
    if (!user) { router.navigate(['/login']); return false; }
    if (roles.includes(user.role)) return true;
    router.navigate(['/unauthorized']);
    return false;
  };
}
