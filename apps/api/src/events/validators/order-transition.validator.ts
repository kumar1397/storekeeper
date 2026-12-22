import { OrderStatus } from '../../generated/prisma/client';
import { ORDER_TRANSITIONS } from '../constants/order-transitions';

type SupportedEventType = keyof typeof ORDER_TRANSITIONS;

export function getNextOrderStatus(
  eventType: string,
  currentStatus: OrderStatus,
): OrderStatus | null {
  if (!(eventType in ORDER_TRANSITIONS)) {
    return null;
  }

  const transition = ORDER_TRANSITIONS[eventType as SupportedEventType];

  const allowedStatuses: readonly OrderStatus[] = transition.from;

  if (!allowedStatuses.includes(currentStatus)) {
    return null;
  }

  return transition.to;
}
