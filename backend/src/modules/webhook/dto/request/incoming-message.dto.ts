import {
  IsISO8601,
  IsNotEmpty,
  IsString,
  Matches,
} from 'class-validator';

export class IncomingMessageDto {
  @IsString()
  @IsNotEmpty()
  message_id!: string;

  @IsString()
  @IsNotEmpty()
  @Matches(/^\+?[0-9\s\-()]{7,20}$/, {
    message: 'sender_phone must be a valid phone number',
  })
  sender_phone!: string;

  @IsString()
  @IsNotEmpty()
  customer_name!: string;

  @IsString()
  @IsNotEmpty()
  message_text!: string;

  @IsISO8601()
  @IsNotEmpty()
  timestamp!: string;
}
