import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { User, UserStatus } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AdminService {
  constructor(private http: HttpClient) {}
  users() { return this.http.get<User[]>(`${environment.apiUrl}/admin/users`); }
  updateStatus(id: number, status: UserStatus) { return this.http.patch<User>(`${environment.apiUrl}/admin/users/${id}/status?status=${status}`, {}); }
  analytics() { return this.http.get<{ farmers: number; customers: number }>(`${environment.apiUrl}/admin/analytics`); }
}
