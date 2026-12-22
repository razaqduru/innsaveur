import type { User } from "@/types/user";

export const MOCK_USERS: User[] = [
  {
    id: "user-001",
    fullName: "Amina Hassan",
    email: "amina@example.com",
    phoneNumber: "+255700000001",
    role: "customer",
    isVerified: true,
    createdAt: "2026-09-01T09:00:00.000Z",
    updatedAt: "2026-10-12T12:00:00.000Z",
  },
  {
    id: "user-002",
    fullName: "Daniel Joseph",
    email: "daniel@example.com",
    phoneNumber: "+255700000002",
    role: "customer",
    isVerified: true,
    createdAt: "2026-09-10T10:00:00.000Z",
    updatedAt: "2026-10-15T15:00:00.000Z",
  },
];
