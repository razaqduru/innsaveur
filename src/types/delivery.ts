export type FulfillmentType = "table_service" | "delivery";

export interface DeliveryAddress {
  recipientName: string;
  phoneNumber: string;
  address: string;
  city: string;
  region: string;
  latitude?: number;
  longitude?: number;
  deliveryInstructions?: string;
}

export interface TableServiceDetails {
  hotelId: string;
  tableNumber: string;
  guestName?: string;
  phoneNumber: string;
  instructions?: string;
}

export interface DeliveryDetails {
  address: DeliveryAddress;
  deliveryFee: number;
  estimatedDeliveryMinutes?: number;
}

export interface FulfillmentDetails {
  type: FulfillmentType;
  tableService?: TableServiceDetails;
  delivery?: DeliveryDetails;
}
