export type Role = 'FARMER' | 'CUSTOMER' | 'ADMIN';
export type UserStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'BLOCKED';

export interface User { id: number; name: string; email: string; role: Role; status: UserStatus; location?: string; }
export interface AuthResponse { token: string; user: User; }
