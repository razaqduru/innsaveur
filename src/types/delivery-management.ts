export type DriverStatus = "available" | "busy" | "inactive";

export type DeliveryStatus =
  | "assigned"
  | "picked_up"
  | "in_transit"
  | "delivered"
  | "failed";

export interface DeliveryDriver {
  id: string;
  fullName: string;
  phoneNumber: string;
  vehicleType: "motorcycle" | "car" | "bicycle";
  vehicleNumber: string;
  status: DriverStatus;
  createdAt: string;
}

export interface DeliveryAssignment {
  id: string;
  orderId: string;
  driverId: string;
  status: DeliveryStatus;
  assignedAt: string;
  pickedUpAt?: string;
  deliveredAt?: string;
  notes?: string;
}
