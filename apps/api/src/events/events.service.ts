import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { getNextOrderStatus } from './validators/order-transition.validator';
import { DatabaseService } from '../database/database.service';
import { CreateEventDto } from './dto/create-event.dto';
import { Prisma } from '../generated/prisma/client';

@Injectable()
export class EventsService {
  constructor(private readonly database: DatabaseService) {}

  async receiveEvent(createEventDto: CreateEventDto) {
    return this.database.$transaction(async (tx) => {
      const { storeId, externalEventId, externalOrderId, eventType, payload } =
        createEventDto;

      // 1. Verify that the Store exists.
      const store = await tx.store.findUnique({
        where: { id: storeId },
      });

      if (!store) {
        throw new NotFoundException('Store not found');
      }

      // 2. Check whether this event has already been received.
      const existingEvent = await tx.commerceEvent.findUnique({
        where: {
          storeId_externalEventId: {
            storeId,
            externalEventId,
          },
        },
      });

      if (existingEvent) {
        return {
          message: 'Duplicate event ignored',
          duplicate: true,
          event: existingEvent,
        };
      }

      // 3. Find the associated Order.
      let order = await tx.order.findUnique({
        where: {
          storeId_externalOrderId: {
            storeId,
            externalOrderId,
          },
        },
      });

      // 4. Create an Order only for ORDER_CREATED.
      if (!order) {
        if (eventType !== 'ORDER_CREATED') {
          throw new NotFoundException('Order not found');
        }

        const amount = payload.amount;
        const currency = payload.currency;

        if (
          typeof amount !== 'number' ||
          !Number.isFinite(amount) ||
          amount < 0
        ) {
          throw new BadRequestException('Invalid amount');
        }

        if (typeof currency !== 'string' || !/^[A-Z]{3}$/.test(currency)) {
          throw new BadRequestException('Invalid currency');
        }

        order = await tx.order.create({
          data: {
            storeId,
            externalOrderId,
            amount,
            currency,
            status: 'PENDING',
          },
        });
      }

      // 5. Save the new event.
      const event = await tx.commerceEvent.create({
        data: {
          storeId,
          orderId: order.id,
          externalEventId,
          eventType,
          payload: payload as Prisma.InputJsonValue,
          status: 'RECEIVED',
        },
      });

      // 6. Update the Order's business status if this event is supported.
      // 6. Validate and apply the Order status transition.
      const nextStatus = getNextOrderStatus(eventType, order.status);

      if (nextStatus) {
        order = await tx.order.update({
          where: { id: order.id },
          data: { status: nextStatus },
        });
      }

      return {
        message: 'Event saved successfully',
        duplicate: false,
        order,
        event,
      };
    });
  }
}
