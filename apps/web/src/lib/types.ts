export type IncidentStatus = "OPEN" | "RESOLVED" | string;
export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | string;
export type PaymentStatus = "PENDING" | "SUCCEEDED" | "FAILED" | string;

export interface Order {
  id: string;
  externalOrderId: string;
  amount: string | number;
  currency: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
  updatedAt?: string;
  statusUpdatedAt?: string;
  paymentStatusUpdatedAt?: string;
}

export interface Store {
  id: string;
  name?: string;
  platform?: string;
}

export interface Incident {
  id: string;
  storeId: string;
  orderId: string | null;
  type: string;
  status: IncidentStatus;
  severity: string;
  title: string;
  description: string;
  createdAt: string;
  resolvedAt?: string | null;
  order?: Order | null;
  store?: Store | null;
}

export interface IncidentAnalysis {
  summary: string;
  likelyCause: string;
  recommendedAction: "RETRY_ORDER_PROCESSING" | "MANUAL_INVESTIGATION";
  reasoning: string;
}

export interface ApiError {
  message: string | string[];
  statusCode?: number;
}