import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { orderService } from "@/services";
import type { CreateOrderData } from "@/types/order";

export function useOrders(userId?: string) {
  return useQuery({
    queryKey: ["orders", userId ?? "guest"],
    queryFn: orderService.getOrders,
    enabled: Boolean(userId),

    refetchInterval: (query) => {
      const orders = query.state.data ?? [];

      const hasActiveOrders = orders.some(
        (order) => order.status !== "delivered" && order.status !== "cancelled"
      );

      return hasActiveOrders ? 15_000 : false;
    },

    refetchIntervalInBackground: false,
  });
}

export function useCreateOrder() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateOrderData) => orderService.createOrder(data),

    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}
