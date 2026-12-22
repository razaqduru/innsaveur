export interface CartItem {
  id: string;
  mealId: string;
  hotelId: string;
  mealName: string;
  mealImageUrl: string;
  imageStorageId?: string;
  unitPrice: number;
  quantity: number;
  specialInstructions?: string;
}

export interface Cart {
  id: string;
  userId?: string;
  hotelId: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
  currency: "TZS";
}

export interface AddToCartData {
  mealId: string;
  hotelId: string;
  quantity: number;
  specialInstructions?: string;
}
