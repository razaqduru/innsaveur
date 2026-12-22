import { useMutation } from "@tanstack/react-query";
import { authService } from "@/services";
import type { LoginCredentials } from "@/types/user";

export function useLogin() {
  return useMutation({
    mutationFn: (credentials: LoginCredentials) =>
      authService.login(credentials),
  });
}
