import type { AdminOrder } from "@/types/admin-order";
import { apiClient } from "@/lib/api-client";
import { API_ENDPOINTS } from "@/services/api/endpoints";
import type { CreateOrderData, Order, OrderStatus } from "@/types/order";
import type { FulfillmentDetails } from "@/types/delivery";

interface BackendOrderItem {
  id: string;
  meal_id: string | null;
  meal_name: string;
  quantity: number;
  unit_price: number | string;
  special_instructions: string | null;
  created_at: string;
}

interface BackendStatusHistory {
  status: OrderStatus;
  message: string | null;
  created_at: string;
}

interface BackendOrder {
  id: string;
  order_number: string;
  user_id: string;
  hotel_id: string;
  hotel_name: string;
  driver_id?: string | null;
  fulfillment_type: "table" | "delivery";
  status: OrderStatus;
  delivery_address: string | null;
  customer_phone: string | null;
  table_number: string | null;
  subtotal: number | string;
  delivery_fee: number | string;
  discount: number | string;
  total: number | string;
  currency: string;
  estimated_preparation_minutes: number | null;
  created_at: string;
  updated_at: string;
  items: BackendOrderItem[];
  status_history?: BackendStatusHistory[];
}

const DELIVERY_METADATA_PREFIX = "INNSAVEUR_DELIVERY_V1\n";

const toNumber = (value: number | string): number => Number(value);

export function decodeDeliveryAddress(value: string | null) {
  const fallback = {
    recipientName: "",
    address: value ?? "",
    city: "",
    region: "",
    deliveryInstructions: "",
  };

  if (!value?.startsWith(DELIVERY_METADATA_PREFIX)) {
    return fallback;
  }

  try {
    const parsed = JSON.parse(
      value.slice(DELIVERY_METADATA_PREFIX.length),
    );

    return {
      recipientName: typeof parsed.recipientName === "string"
        ? parsed.recipientName : "",
      address: typeof parsed.address === "string" ? parsed.address : "",
      city: typeof parsed.city === "string" ? parsed.city : "",
      region: typeof parsed.region === "string" ? parsed.region : "",
      deliveryInstructions:
        typeof parsed.deliveryInstructions === "string"
          ? parsed.deliveryInstructions : "",
    };
  } catch {
    return fallback;
  }
}

function toFulfillment(order: BackendOrder): FulfillmentDetails {
  if (order.fulfillment_type === "delivery") {
    const address = decodeDeliveryAddress(order.delivery_address);

    return {
      type: "delivery",
      delivery: {
        address: {
          ...address,
          phoneNumber: order.customer_phone ?? "",
        },
        deliveryFee: toNumber(order.delivery_fee),
      },
    };
  }

  return {
    type: "table_service",
    tableService: {
      hotelId: order.hotel_id,
      tableNumber: order.table_number ?? "",
      phoneNumber: order.customer_phone ?? "",
    },
  };
}

function toOrder(order: BackendOrder): Order {
  return {
    id: order.id,
    orderNumber: order.order_number,
    userId: order.user_id,
    hotelId: order.hotel_id,
    hotelName: order.hotel_name,
    items: order.items.map((item) => ({
      id: item.id,
      mealId: item.meal_id ?? "",
      hotelId: order.hotel_id,
      mealName: item.meal_name,
      mealImageUrl: "",
      unitPrice: toNumber(item.unit_price),
      quantity: item.quantity,
      specialInstructions: item.special_instructions ?? undefined,
    })),
    fulfillmentType:
      order.fulfillment_type === "table" ? "table_service" : "delivery",
    fulfillment: toFulfillment(order),
    status: order.status,
    subtotal: toNumber(order.subtotal),
    deliveryFee: toNumber(order.delivery_fee),
    discount: toNumber(order.discount),
    total: toNumber(order.total),
    currency: order.currency as "TZS",
    estimatedPreparationMinutes:
      order.estimated_preparation_minutes ?? undefined,
    statusHistory: (order.status_history ?? []).map((entry) => ({
      status: entry.status,
      message: entry.message ?? undefined,
      timestamp: entry.created_at,
    })),
    createdAt: order.created_at,
    updatedAt: order.updated_at,
  };
}

function toBackendPayload(data: CreateOrderData) {
  const isDelivery = data.fulfillment.type === "delivery";
  const delivery = data.fulfillment.delivery;
  const tableService = data.fulfillment.tableService;

  const deliveryAddress = delivery?.address;

  return {
    hotel_id: data.hotelId,
    fulfillment_type: isDelivery ? "delivery" : "table",
    delivery_address: isDelivery && deliveryAddress
      ? DELIVERY_METADATA_PREFIX + JSON.stringify({
          recipientName: deliveryAddress.recipientName,
          address: deliveryAddress.address,
          city: deliveryAddress.city,
          region: deliveryAddress.region,
          deliveryInstructions: deliveryAddress.deliveryInstructions ?? "",
        })
      : null,
    customer_phone: isDelivery
      ? deliveryAddress?.phoneNumber
      : tableService?.phoneNumber,
    table_number: isDelivery ? null : tableService?.tableNumber,
    items: data.items.map((item) => ({
      meal_id: item.mealId,
      quantity: item.quantity,
      special_instructions: item.specialInstructions ?? null,
    })),
  };
}

export const orderService = {
  async getOrders(): Promise<Order[]> {
    const response = await apiClient.get<BackendOrder[]>(
      API_ENDPOINTS.ORDERS.LIST,
    );

    return response.data.map(toOrder);
  },

  async createOrder(data: CreateOrderData): Promise<Order> {
    const response = await apiClient.post<BackendOrder>(
      API_ENDPOINTS.ORDERS.CREATE,
      toBackendPayload(data),
    );

    return toOrder(response.data);
  },
};

export const hotelOrderService = {
  async getOrders(hotelId: string): Promise<AdminOrder[]> {
    const response = await apiClient.get<AdminOrder[]>(
      API_ENDPOINTS.HOTEL_ORDERS.LIST(hotelId),
    );

    return response.data;
  },

  async updateStatus(
    hotelId: string,
    orderId: string,
    status: OrderStatus,
    message?: string,
  ): Promise<AdminOrder> {
    const response = await apiClient.patch<AdminOrder>(
      API_ENDPOINTS.HOTEL_ORDERS.UPDATE_STATUS(hotelId, orderId),
      { status, message: message ?? null },
    );

    return response.data;
  },
};
