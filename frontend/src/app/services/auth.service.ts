import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { Router } from '@angular/router';

export type Role = 'ADMIN' | 'FARMER' | 'CUSTOMER';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: Role;
  phone?: string;
  address?: string;
  location?: string;
}

export interface UserDto {
  id?: number;
  name: string;
  email: string;
  role: Role;
  status?: string;
  phone?: string;
  address?: string;
  avatarUrl?: string;
  createdAt?: string;
}

export interface AuthResponse {
  accessToken?: string;
  token?: string;
  jwtToken?: string;
  refreshToken?: string;
  user: UserDto;
}

export interface ApiResponse<T> {
  success?: boolean;
  message?: string;
  data?: T;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  login(email: string, password: string): Observable<AuthResponse> {
    const req: LoginRequest = { email, password };

    return this.http.post<ApiResponse<AuthResponse> | AuthResponse>(
      `${this.apiUrl}/auth/login`,
      req
    ).pipe(
      map((res: any) => res?.data ?? res),
      tap((authResponse: AuthResponse) => {
        const token =
          authResponse?.accessToken ||
          authResponse?.token ||
          authResponse?.jwtToken;

        if (token) {
          localStorage.setItem('token', token);
        }

        if (authResponse?.refreshToken) {
          localStorage.setItem('refreshToken', authResponse.refreshToken);
        }

        if (authResponse?.user) {
          localStorage.setItem('user', JSON.stringify(authResponse.user));
        }
      })
    );
  }

  register(payload: RegisterRequest): Observable<ApiResponse<UserDto>> {
    return this.http.post<ApiResponse<UserDto> | UserDto>(
      `${this.apiUrl}/auth/register`,
      payload
    ).pipe(
      map((res: any) => {
        if (res?.success !== undefined) {
          return res as ApiResponse<UserDto>;
        }

        return {
          success: true,
          message: 'Account created successfully',
          data: res as UserDto
        };
      })
    );
  }

  logout(): void {
    localStorage.clear();
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  getCurrentUser(): UserDto | null {
    const rawUser = localStorage.getItem('user');

    if (!rawUser) {
      return null;
    }

    try {
      return JSON.parse(rawUser) as UserDto;
    } catch {
      localStorage.removeItem('user');
      return null;
    }
  }

  currentUser(): UserDto | null {
    return this.getCurrentUser();
  }

  isLoggedIn(): boolean {
    return !!this.getToken() && !!this.currentUser();
  }

  isCustomer(): boolean {
    return this.currentUser()?.role === 'CUSTOMER';
  }

  isFarmer(): boolean {
    return this.currentUser()?.role === 'FARMER';
  }

  isAdmin(): boolean {
    return this.currentUser()?.role === 'ADMIN';
  }

  hasRole(role: Role): boolean {
    return this.currentUser()?.role === role;
  }
}