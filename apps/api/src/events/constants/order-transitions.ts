import { OrderStatus } from '../../generated/prisma/client';

export const ORDER_TRANSITIONS = {
  ORDER_CONFIRMED: {
    from: [OrderStatus.PENDING],
    to: OrderStatus.CONFIRMED,
  },

  ORDER_PROCESSING: {
    from: [OrderStatus.CONFIRMED],
    to: OrderStatus.PROCESSING,
  },

  ORDER_SHIPPED: {
    from: [OrderStatus.PROCESSING],
    to: OrderStatus.SHIPPED,
  },

  ORDER_DELIVERED: {
    from: [OrderStatus.SHIPPED],
    to: OrderStatus.DELIVERED,
  },
} as const;