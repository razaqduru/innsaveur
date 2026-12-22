export type MealAvailability = "available" | "unavailable" | "sold_out";

export type DietaryTag =
  | "vegetarian"
  | "vegan"
  | "halal"
  | "gluten_free"
  | "dairy_free"
  | "spicy";

export interface MealCategory {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  imageStorageId?: string;
  isActive?: boolean;
}

export interface Meal {
  id: string;
  hotelId: string;
  categoryId: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  gallery?: string[];
  price: number;
  discountedPrice?: number;
  currency: "TZS";
  availability: MealAvailability;
  dietaryTags: DietaryTag[];
  allergens?: string[];
  preparationTimeMinutes?: number;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MealSummary {
  id: string;
  hotelId: string;
  categoryId: string;
  hotelName: string;
  name: string;
  imageUrl: string;
  imageStorageId?: string;
  price: number;
  discountedPrice?: number;
  availability: MealAvailability;
  description?: string;
  dietaryTags?: DietaryTag[];
  allergens?: string[];
  preparationTimeMinutes?: number;
}
