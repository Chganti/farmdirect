// src/app/models/index.ts

export type UserRole = 'FARMER' | 'CUSTOMER' | 'ADMIN';
export type UserStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED';
export type OrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
export type CropCategory = 'VEGETABLES' | 'FRUITS' | 'GRAINS' | 'PULSES' | 'SPICES' | 'DAIRY' | 'OTHER';

// ── Auth ─────────────────────────────────────────────────────
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
  address?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  user: User;
}

// ── User ─────────────────────────────────────────────────────
export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  phone?: string;
  address?: string;
  avatarUrl?: string;
  createdAt: string;
}

// ── Crop ─────────────────────────────────────────────────────
export interface Crop {
  id: number;
  farmerId: number;
  farmerName: string;
  farmerEmail: string;
  name: string;
  category: CropCategory;
  pricePerKg: number;
  quantityKg: number;
  imageUrl?: string;
  description?: string;
  location: string;
  harvestDate: string;
  isAvailable: boolean;
  avgRating: number;
  totalReviews: number;
  createdAt: string;
}

export interface CropRequest {
  name: string;
  category: CropCategory;
  pricePerKg: number;
  quantityKg: number;
  imageUrl?: string;
  description?: string;
  location: string;
  harvestDate: string;
}

export interface CropFilter {
  category?: CropCategory;
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

// ── Order ─────────────────────────────────────────────────────
export interface OrderItemRequest {
  cropId: number;
  quantityKg: number;
}

export interface PlaceOrderRequest {
  items: OrderItemRequest[];
  deliveryAddress: string;
  notes?: string;
}

export interface OrderItem {
  id: number;
  cropId: number;
  cropName: string;
  cropImageUrl?: string;
  quantityKg: number;
  pricePerKg: number;
  subtotal: number;
}

export interface Order {
  id: number;
  customerId: number;
  customerName: string;
  totalPrice: number;
  status: OrderStatus;
  deliveryAddress: string;
  notes?: string;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

// ── Cart ─────────────────────────────────────────────────────
export interface CartItem {
  id: number;
  crop: Crop;
  quantityKg: number;
  subtotal: number;
}

// ── Review ────────────────────────────────────────────────────
export interface Review {
  id: number;
  customerId: number;
  customerName: string;
  rating: number;
  comment?: string;
  createdAt: string;
}

export interface ReviewRequest {
  rating: number;
  comment?: string;
}

// ── Analytics ────────────────────────────────────────────────
export interface AdminAnalytics {
  totalUsers: number;
  totalFarmers: number;
  totalCustomers: number;
  pendingFarmers: number;
  totalCrops: number;
  totalOrders: number;
  totalRevenue: number;
  ordersThisMonth: number;
  cropsByCategory: { category: string; count: number }[];
}

// ── API Wrappers ─────────────────────────────────────────────
export interface ApiResponse<T> {
  user: any;
  success: boolean;
  message: string;
  data: T;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}
