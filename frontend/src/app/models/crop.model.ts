export type CropCategory = 'VEGETABLES' | 'FRUITS' | 'GRAINS' | 'PULSES' | 'SPICES' | 'OILSEEDS' | 'OTHER';

export interface Crop {
  id: number; farmerId: number; farmerName: string; farmerLocation?: string;
  name: string; category: CropCategory; pricePerKg: number; quantityAvailable: number;
  imageUrl?: string; description?: string; location: string; harvestDate: string;
  ratingAverage: number; ratingCount: number;
}
export interface CropRequest {
  name: string; category: CropCategory; pricePerKg: number; quantityAvailable: number;
  imageUrl?: string; description?: string; location: string; harvestDate: string;
}
