import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type { User, UserStatus } from "@/types/user";

interface UserState {
  users: User[];
  addUser: (user: User) => void;
  updateUser: (id: string, updates: Partial<User>) => void;
  updateUserStatus: (id: string, status: UserStatus) => void;
  deleteUser: (id: string) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      users: [],

      addUser: (user) =>
        set((state) => ({ users: [user, ...state.users] })),

      updateUser: (id, updates) =>
        set((state) => ({
          users: state.users.map((user) =>
            user.id === id
              ? { ...user, ...updates, updatedAt: new Date().toISOString() }
              : user
          ),
        })),

      updateUserStatus: (id, status) =>
        set((state) => ({
          users: state.users.map((user) =>
            user.id === id
              ? { ...user, status, updatedAt: new Date().toISOString() }
              : user
          ),
        })),

      deleteUser: (id) =>
        set((state) => ({
          users: state.users.filter((user) => user.id !== id),
        })),
    }),
    {
      name: "innsaveur-users",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
