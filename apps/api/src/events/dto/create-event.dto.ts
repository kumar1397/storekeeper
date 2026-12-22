
import {
  IsObject,
  IsString,
  IsUUID,
  IsNotEmpty,
} from 'class-validator';

export class CreateEventDto {
  @IsUUID()
  storeId: string;

  @IsString()
  @IsNotEmpty()
  externalEventId: string;

  @IsString()
  @IsNotEmpty()
  externalOrderId: string;

  @IsString()
  @IsNotEmpty()
  eventType: string;

  @IsObject()
  payload: Record<string, unknown>;
}
