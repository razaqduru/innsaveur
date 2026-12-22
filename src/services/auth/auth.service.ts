import { apiClient } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import { adaptUser, type UserApiResponse } from "@/adapters/user.adapter";
import type {
  AuthTokens,
  LoginCredentials,
  RegisterData,
  User,
} from "@/types/user";

export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthTokens> {
    const response = await apiClient.post<AuthTokens>(
      API_ENDPOINTS.AUTH.LOGIN,
      credentials,
    );

    return response.data;
  },

  async register(data: RegisterData): Promise<User> {
    const response = await apiClient.post<UserApiResponse>(
      API_ENDPOINTS.AUTH.REGISTER,
      {
        full_name: data.fullName,
        email: data.email,
        password: data.password,
        phone: data.phoneNumber || null,
      },
    );

    return adaptUser(response.data);
  },

  async getCurrentUser(): Promise<User> {
    const response = await apiClient.get<UserApiResponse>(
      API_ENDPOINTS.AUTH.ME,
    );

    return adaptUser(response.data);
  },
};
