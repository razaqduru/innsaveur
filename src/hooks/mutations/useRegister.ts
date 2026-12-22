import { useMutation } from "@tanstack/react-query";
import { authService } from "@/services";
import type { RegisterData } from "@/types/user";

export function useRegister() {
  return useMutation({
    mutationFn: (data: RegisterData) => authService.register(data),
  });
}
