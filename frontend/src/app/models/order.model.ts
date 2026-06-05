export type OrderStatus = 'PENDING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export interface OrderItem { id: number; cropId: number; cropName: string; farmerId: number; farmerName: string; quantity: number; price: number; status: OrderStatus; }
export interface Order { id: number; customerId: number; customerName: string; totalPrice: number; status: OrderStatus; createdAt: string; items: OrderItem[]; }
export interface CartItem { cropId: number; cropName: string; pricePerKg: number; quantity: number; imageUrl?: string; }
