export type UserRole =
  | "customer"
  | "hotel_admin"
  | "platform_admin"
  | "driver";

export type UserStatus = "active" | "inactive";

export interface User {
  id: string;
  fullName: string;
  email: string;
  phoneNumber: string;
  role: UserRole;
  isVerified: boolean;
  status?: UserStatus;
  createdAt: string;
  updatedAt: string;
  avatarUrl?: string;
}

export interface UserProfile {
  userId: string;
  fullName: string;
  phoneNumber: string;
  avatarUrl?: string;
  preferredLocation?: string;
}

export interface UserAddress {
  id: string;
  userId: string;
  label: string;
  address: string;
  latitude?: number;
  longitude?: number;
  isDefault: boolean;
}

export interface AuthTokens {
  access_token: string;
  token_type: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  fullName: string;
  email: string;
  phoneNumber?: string;
  password: string;
}
