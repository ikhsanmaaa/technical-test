import { ApiProperty } from '@nestjs/swagger';
import {
  IsISO8601,
  IsNotEmpty,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';

export class IncomingMessageDto {
  @ApiProperty({ example: 'MSG-2026-001', maxLength: 128 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  message_id!: string;

  @ApiProperty({ example: '+6281234567890' })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\+?[0-9\s\-()]{7,20}$/, {
    message: 'sender_phone must be a valid phone number',
  })
  sender_phone!: string;

  @ApiProperty({ example: 'Budi Santoso', maxLength: 200 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  customer_name!: string;

  @ApiProperty({
    example: 'Aplikasi selalu force close saat saya klik tombol bayar!',
    maxLength: 4000,
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(4000)
  message_text!: string;

  @ApiProperty({ example: '2026-11-30T10:00:00Z' })
  @IsISO8601()
  @IsNotEmpty()
  timestamp!: string;
}
