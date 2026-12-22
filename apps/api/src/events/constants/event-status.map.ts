import { OrderStatus } from '../../generated/prisma/client';

export const EVENT_STATUS_MAP: Record<string, OrderStatus> = {
  ORDER_CREATED: OrderStatus.PENDING,
  PAYMENT_FAILED: OrderStatus.PAYMENT_FAILED,
  ORDER_CONFIRMED: OrderStatus.CONFIRMED,
  ORDER_SHIPPED: OrderStatus.SHIPPED,
  ORDER_DELIVERED: OrderStatus.DELIVERED,
};