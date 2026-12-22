import { OrderStatus } from '../../generated/prisma/client';

export const ORDER_TRANSITIONS = {
  PAYMENT_FAILED: {
    from: [OrderStatus.PENDING],
    to: OrderStatus.PAYMENT_FAILED,
  },

  ORDER_CONFIRMED: {
    from: [OrderStatus.PENDING],
    to: OrderStatus.CONFIRMED,
  },

  ORDER_SHIPPED: {
    from: [OrderStatus.CONFIRMED],
    to: OrderStatus.SHIPPED,
  },

  ORDER_DELIVERED: {
    from: [OrderStatus.SHIPPED],
    to: OrderStatus.DELIVERED,
  },
} as const;