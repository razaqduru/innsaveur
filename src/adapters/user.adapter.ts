import type { User, UserRole } from "@/types/user";

export interface UserApiResponse {
  id: string;
  full_name: string;
  email: string;
  phone?: string | null;
  role: string;
  is_active: boolean;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

const validRoles: UserRole[] = [
  "customer",
  "hotel_admin",
  "platform_admin",
  "driver",
];

export function adaptUser(data: UserApiResponse): User {
  if (!validRoles.includes(data.role as UserRole)) {
    throw new Error(`Unsupported account role: ${data.role}`);
  }

  return {
    id: data.id,
    fullName: data.full_name,
    email: data.email,
    phoneNumber: data.phone ?? "",
    role: data.role as UserRole,
    isVerified: data.is_verified,
    status: data.is_active ? "active" : "inactive",
    createdAt: data.created_at,
    updatedAt: data.updated_at,
  };
}
